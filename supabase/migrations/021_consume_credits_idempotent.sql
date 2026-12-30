-- Serialize consumption with cancellation and restoration for the appointment.
-- Existing usage rows define the operation and its result until restored.
CREATE OR REPLACE FUNCTION public.consume_credits(
  p_email TEXT,
  p_amount INTEGER,
  p_appointment_id UUID
) RETURNS TABLE(credit_id UUID, amount INTEGER)
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_existing_total BIGINT;
  v_patient_mismatch BOOLEAN;
  v_status TEXT;
  v_total_available BIGINT;
  v_remaining_to_take INTEGER;
  v_credit_rec RECORD;
  v_take INTEGER;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'CREDIT_NO_OP';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('omf-therapie:credits:' || p_appointment_id::TEXT));

  SELECT a.status INTO v_status
    FROM public.appointments a WHERE a.id = p_appointment_id;
  IF v_status = 'cancelled' THEN
    RAISE EXCEPTION 'CREDIT_APPOINTMENT_CANCELLED';
  END IF;

  SELECT COALESCE(SUM(cu.amount), 0),
         COALESCE(BOOL_OR(c.patient_email IS DISTINCT FROM LOWER(p_email)), false)
    INTO v_existing_total, v_patient_mismatch
    FROM public.credit_usages cu
    JOIN public.credits c ON c.id = cu.credit_id
    WHERE cu.appointment_id = p_appointment_id;

  IF v_existing_total > 0 THEN
    IF v_existing_total <> p_amount OR v_patient_mismatch THEN
      RAISE EXCEPTION 'CREDIT_CONFLICT: existing consumption differs from request'
        USING ERRCODE = 'check_violation';
    END IF;

    RETURN QUERY
      SELECT cu.credit_id, cu.amount
        FROM public.credit_usages cu
        JOIN public.credits c ON c.id = cu.credit_id
        WHERE cu.appointment_id = p_appointment_id
        ORDER BY c.created_at ASC, c.id ASC;
    RETURN;
  END IF;

  WITH locked AS (
    SELECT c.remaining FROM public.credits c
    WHERE c.patient_email = LOWER(p_email) AND c.remaining > 0
    ORDER BY c.created_at ASC, c.id ASC
    FOR UPDATE
  )
  SELECT COALESCE(SUM(locked.remaining), 0) INTO v_total_available FROM locked;

  IF v_total_available < p_amount THEN
    RAISE EXCEPTION 'CREDIT_INSUFFICIENT: disponible %, demandé %', v_total_available, p_amount
      USING ERRCODE = 'check_violation';
  END IF;

  v_remaining_to_take := p_amount;
  FOR v_credit_rec IN
    SELECT c.id, c.remaining FROM public.credits c
    WHERE c.patient_email = LOWER(p_email) AND c.remaining > 0
    ORDER BY c.created_at ASC, c.id ASC
    FOR UPDATE
  LOOP
    EXIT WHEN v_remaining_to_take <= 0;
    v_take := LEAST(v_credit_rec.remaining, v_remaining_to_take);
    UPDATE public.credits c SET remaining = c.remaining - v_take WHERE c.id = v_credit_rec.id;
    INSERT INTO public.credit_usages(credit_id, appointment_id, amount)
      VALUES (v_credit_rec.id, p_appointment_id, v_take);
    v_remaining_to_take := v_remaining_to_take - v_take;
    credit_id := v_credit_rec.id;
    amount := v_take;
    RETURN NEXT;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_credits(TEXT, INTEGER, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_credits(TEXT, INTEGER, UUID) TO service_role;

-- Acquire credit row locks in the same FIFO order as consumption. This also
-- avoids lock-order inversions when restoring and consuming different visits.
CREATE OR REPLACE FUNCTION public.restore_credits(p_appointment_id UUID)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('omf-therapie:credits:' || p_appointment_id::TEXT));

  PERFORM c.id
    FROM public.credits c
    WHERE EXISTS (
      SELECT 1 FROM public.credit_usages cu
      WHERE cu.credit_id = c.id AND cu.appointment_id = p_appointment_id
    )
    ORDER BY c.created_at ASC, c.id ASC
    FOR UPDATE;

  UPDATE public.credits c
    SET remaining = c.remaining + cu.consumed
    FROM (
      SELECT credit_id, SUM(amount) AS consumed
        FROM public.credit_usages
        WHERE appointment_id = p_appointment_id
        GROUP BY credit_id
    ) cu
    WHERE c.id = cu.credit_id;

  DELETE FROM public.credit_usages WHERE appointment_id = p_appointment_id;
END;
$$;

REVOKE ALL ON FUNCTION public.restore_credits(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.restore_credits(UUID) TO service_role;
