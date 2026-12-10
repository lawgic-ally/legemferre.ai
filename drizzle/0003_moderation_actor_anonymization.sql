CREATE OR REPLACE FUNCTION prevent_discussion_audit_mutation() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW.moderator_actor_id = 'deleted-account'
     AND (to_jsonb(NEW) - 'moderator_actor_id') = (to_jsonb(OLD) - 'moderator_actor_id') THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'discussion audit records are append-only except for account anonymization';
END;
$$ LANGUAGE plpgsql;
