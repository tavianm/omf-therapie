-- Direct grants to Supabase client roles survive a revoke from PUBLIC.
-- Keep these three SECURITY DEFINER operations server-only.
DO $restrict_credits$
DECLARE
  fn regprocedure;
BEGIN
  REVOKE EXECUTE ON FUNCTION
    public.consume_credits(text, integer, uuid),
    public.restore_credits(uuid),
    public.cancel_appointment_with_credits(uuid, text, text)
  FROM PUBLIC, anon, authenticated;

  GRANT EXECUTE ON FUNCTION
    public.consume_credits(text, integer, uuid),
    public.restore_credits(uuid),
    public.cancel_appointment_with_credits(uuid, text, text)
  TO service_role;

  FOREACH fn IN ARRAY ARRAY[
    'public.consume_credits(text,integer,uuid)'::regprocedure,
    'public.restore_credits(uuid)'::regprocedure,
    'public.cancel_appointment_with_credits(uuid,text,text)'::regprocedure
  ] LOOP
    IF has_function_privilege('anon', fn, 'EXECUTE')
       OR has_function_privilege('authenticated', fn, 'EXECUTE')
       OR NOT has_function_privilege('service_role', fn, 'EXECUTE') THEN
      RAISE EXCEPTION 'Unexpected execution privileges for %', fn;
    END IF;
  END LOOP;
END;
$restrict_credits$;
