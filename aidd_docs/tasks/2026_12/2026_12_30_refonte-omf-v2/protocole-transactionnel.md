# Protocole des essais transactionnels complémentaires

Depuis la racine du worktree `44c804a`, avec Node 22.23.2, les dépendances installées et Docker. Les blocs Bash sont indépendants. Exécuter chacun dans un sous-shell distinct pour que le nettoyage à la sortie ait lieu. Les identifiants du conteneur ci-dessous sont factices. Les scripts ne nécessitent aucun fichier de secrets.

## 1. Tests ciblés du dépôt

```bash
(
set -eu
set -o pipefail
node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism tests/unit/{admin-appointment-side-effects,admin-appointments-post,appointment-conflicts,appointment-eligibility,appointments-pause,appointments-public-mode,availability-api,availability-batch,calendar-cache,cancel-eligibility,credits,google-calendar,idempotency-keys,manual-slots,notifications,reconcile-confirmations,reconcile-invitations,resend-errors,resend,scheduling-migration,scheduling-settings,send-fn,stripe-webhook,time-slot-handlers}.test.ts --reporter=json | node -e 'let s="";process.stdin.on("data",x=>s+=x).on("end",()=>{const r=JSON.parse(s);console.log(r.numTotalTests,r.numPassedTests,r.numFailedTests,r.numPendingTests);for(const t of r.testResults){console.log(t.name.split("/").pop(),t.status,t.assertionResults.length,t.assertionResults.filter(x=>x.status!=="passed").map(x=>x.title),t.message?.slice(0,120))}})'
)
```

## 2. Intégration du dépôt

```bash
(
set -eu
cid=$(docker run --rm -d --tmpfs /var/lib/postgresql/data -p 127.0.0.1::5432 -e POSTGRES_PASSWORD=omf_disposable_test postgres:16-alpine)
trap 'docker stop -t 2 "$cid" >/dev/null' EXIT
port=$(docker port "$cid" 5432/tcp | cut -d: -f2)
export TEST_DATABASE_URL="postgresql://postgres:omf_disposable_test@127.0.0.1:$port/postgres"
for i in {1..30}; do if docker exec "$cid" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi; sleep 1; done
docker exec "$cid" postgres --version
npm run test:integration -- --maxWorkers=1 --reporter=verbose
)
```

## 3. Essais de stockage complémentaires

La contrainte artificielle provoque volontairement une erreur pendant l’annulation sur la base jetable. Le relevé final affiche les usages en centimes. Contrôler le total même si le script retourne zéro. La valeur attendue après correction est 5000, la valeur observée est 10000.

```bash
(
set -eu
cid=$(docker run --rm -d --tmpfs /var/lib/postgresql/data -p 127.0.0.1::5432 -e POSTGRES_PASSWORD=omf_disposable_test postgres:16-alpine)
trap 'docker stop -t 2 "$cid" >/dev/null' EXIT
port=$(docker port "$cid" 5432/tcp | cut -d: -f2)
export TEST_DATABASE_URL="postgresql://postgres:omf_disposable_test@127.0.0.1:$port/postgres"
for i in {1..30}; do if docker exec "$cid" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi; sleep 1; done
docker exec "$cid" postgres --version
node <<'NODE'
const {Pool}=require('pg'), fs=require('node:fs'), assert=require('node:assert/strict');
const url=new URL(process.env.TEST_DATABASE_URL);
assert.equal(url.hostname,'127.0.0.1');
const admin=new Pool({connectionString:url.href});
(async()=>{
  await admin.query('CREATE DATABASE omf_phase3');
  url.pathname='/omf_phase3';
  const pool=new Pool({connectionString:url.href});
  const q=(sql,args)=>pool.query(sql,args).then(r=>r.rows);
  try {
    for(const f of ['local/000_local_compat.sql',...fs.readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort().map(x=>'migrations/'+x)])
      await q(fs.readFileSync('supabase/'+f,'utf8'));
    const add=(min,status='pending')=>q(`INSERT INTO appointments
      (patient_name,patient_email,patient_phone,patient_postal_code,patient_city,patient_reason,
       appointment_type,appointment_mode,duration,base_price,discount,final_price,scheduled_at,status)
      VALUES ('Test','audit@example.invalid','0600000000','34000','Test','Test uniquement',
      'individual','video',60,5000,0,5000,'2030-01-07 08:00+00'::timestamptz + $1::int * interval '1 minute',$2) RETURNING id`,[min,status]).then(r=>r[0].id);
    await q('UPDATE scheduling_settings SET buffer_minutes=15');
    for(let i=0;i<10;i++){
      const attempts=await Promise.allSettled([add(i*1440),add(i*1440)]);
      assert.equal(attempts.filter(x=>x.status==='fulfilled').length,1);
      assert.match(attempts.find(x=>x.status==='rejected').reason.message,/scheduling_conflict/);
    }
    console.log('10/10 simultaneous pairs: one winner');
    await assert.rejects(add(74),/scheduling_conflict/);
    const id=await add(75);
    console.log('74 rejected, 75 accepted');
    await q("UPDATE appointments SET status='rescheduled',rescheduled_to='2030-01-07 13:00+00' WHERE id=$1",[id]);
    await assert.rejects(add(300),/scheduling_conflict/);
    await assert.rejects(add(75),/scheduling_conflict/);
    await q("UPDATE appointments SET status='cancelled' WHERE id=$1",[id]);
    const a=await add(75), b=await add(300);
    console.log('reschedule holds both slots, cancellation releases both');
    await q("UPDATE appointments SET stripe_payment_intent_id='pi_audit' WHERE id=$1",[a]);
    await assert.rejects(q("UPDATE appointments SET stripe_payment_intent_id='pi_audit' WHERE id=$1",[b]),{code:'23505'});
    console.log('duplicate intent rejected');
    const paid=await add(450,'payment_received');
    await q("UPDATE appointments SET credit_applied=2000 WHERE id=$1",[paid]);
    const seed=()=>q("INSERT INTO credits(patient_email,amount,remaining,reason) VALUES ('audit@example.invalid',2000,2000,'cancellation')");
    const consume=x=>q("SELECT consume_credits('audit@example.invalid',$2,$1)",[x,x===b?5000:2000]);
    await seed(); await consume(paid);
    await q('ALTER TABLE credits ADD CONSTRAINT force_issue_failure CHECK(source_appointment_id IS NULL)');
    await assert.rejects(q("SELECT cancel_appointment_with_credits($1,'payment_received',NULL)",[paid]),{code:'23514'});
    const state=await q("SELECT status,(SELECT count(*)::int FROM credit_usages) AS uses,(SELECT sum(remaining)::int FROM credits) AS balance FROM appointments WHERE id=$1",[paid]);
    assert.deepEqual(state,[{status:'payment_received',uses:1,balance:0}]);
    console.log('failed issuance rolled back',state);
    await q("UPDATE appointments SET credit_applied=5000,status='payment_received' WHERE id=$1",[b]);
    await q("INSERT INTO credits(patient_email,amount,remaining,reason) SELECT 'audit@example.invalid',5000,5000,'cancellation' FROM generate_series(1,2)");
    await consume(b);
    console.log('second identical call',await consume(b).then(()=>'accepted',e=>e.message));
    console.log(await q('SELECT count(*)::int AS uses,sum(amount)::int AS total FROM credit_usages WHERE appointment_id=$1',[b]));
  }finally{await pool.end()}
})().catch(e=>{console.error(e.message,e.code);process.exitCode=1}).finally(()=>admin.end());
NODE
)
```

## 4. Relecture du paiement

Le fichier temporaire réutilise les doublures du dépôt et est retiré à la sortie. Deux échecs attendus sur la révision auditée. Après correction, les trois cas doivent réussir.

```bash
(
set -eu
f=$(mktemp tests/unit/phase3-XXXXXXXX.test.ts)
trap 'unlink "$f"' EXIT
cat tests/unit/stripe-webhook.test.ts > "$f"
cat >> "$f" <<'TS'

describe('phase3', () => {
  for (const status of ['cancelled','payment_pending','payment_received']) {
    it('notification after re-read: '+status,async()=>{
      mockRetryReRead({status,confirmation_sent_at:null,stripe_payment_intent_id:status==='payment_received'?'pi_test_123':null});
      mockBuildAndSend.mockResolvedValueOnce({patientEmailSent:true,therapistEmailSent:true});
      await handlePaymentSucceeded('appt_001','pi_test_123','evt_test');
      console.log(status,'notification calls',mockBuildAndSend.mock.calls.length);
      expect(mockBuildAndSend).toHaveBeenCalledTimes(status==='payment_received'?1:0);
    });
  }
});
TS
node_modules/.bin/vitest run "$f" -t phase3 --maxWorkers=1 --reporter=verbose 2>&1 | grep -E 'notification calls|expected .*called|Tests  |failed.*passed|Error:'; exit ${PIPESTATUS[0]}
)
```
