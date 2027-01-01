CREATE OR REPLACE FUNCTION public.enqueue_agent_task(
  p_user_id uuid,
  p_workspace_id uuid,
  p_agent_code text,
  p_input jsonb,
  p_quota_units integer DEFAULT 1
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  sub_row public.subscriptions%rowtype;
  plan_quota integer;
  usage_row public.quota_usage%rowtype;
  new_task_id uuid;
BEGIN
  IF p_user_id IS NULL OR p_workspace_id IS NULL OR p_agent_code IS NULL THEN
    RAISE EXCEPTION 'INVALID_REQUEST';
  END IF;
  IF p_quota_units IS NULL OR p_quota_units < 1 OR p_quota_units > 100 THEN
    RAISE EXCEPTION 'INVALID_QUOTA_UNITS';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = p_workspace_id AND user_id = p_user_id
  ) THEN RAISE EXCEPTION 'WORKSPACE_ACCESS_DENIED'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.agents WHERE code = p_agent_code AND active = true
  ) THEN RAISE EXCEPTION 'AGENT_UNAVAILABLE'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.user_agents
    WHERE workspace_id = p_workspace_id AND agent_code = p_agent_code AND enabled = true
  ) THEN RAISE EXCEPTION 'AGENT_NOT_ENTITLED'; END IF;

  SELECT s.* INTO sub_row
  FROM public.subscriptions s
  WHERE s.workspace_id = p_workspace_id
    AND s.status IN ('active', 'trialing')
    AND now() >= s.current_period_start
    AND now() < s.current_period_end
  ORDER BY s.created_at DESC
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'ACTIVE_SUBSCRIPTION_REQUIRED'; END IF;

  SELECT p.monthly_quota INTO plan_quota
  FROM public.plans p
  WHERE p.code = sub_row.plan_code AND p.active = true;
  IF plan_quota IS NULL THEN RAISE EXCEPTION 'PLAN_QUOTA_NOT_CONFIGURED'; END IF;

  INSERT INTO public.quota_usage(workspace_id, period_start, period_end, used_units)
  VALUES (p_workspace_id, sub_row.current_period_start, sub_row.current_period_end, 0)
  ON CONFLICT (workspace_id, period_start) DO NOTHING;
  SELECT * INTO usage_row
  FROM public.quota_usage
  WHERE workspace_id = p_workspace_id AND period_start = sub_row.current_period_start
  FOR UPDATE;
  IF usage_row.used_units + p_quota_units > plan_quota THEN RAISE EXCEPTION 'QUOTA_EXCEEDED'; END IF;

  UPDATE public.quota_usage
  SET used_units = used_units + p_quota_units, updated_at = now()
  WHERE id = usage_row.id;
  INSERT INTO public.tasks(workspace_id, requested_by, agent_code, input, quota_units)
  VALUES (p_workspace_id, p_user_id, p_agent_code, coalesce(p_input, '{}'::jsonb), p_quota_units)
  RETURNING id INTO new_task_id;
  INSERT INTO public.activity_logs(workspace_id, actor_id, event_type, entity_type, entity_id)
  VALUES (p_workspace_id, p_user_id, 'task.queued', 'task', new_task_id::text);
  RETURN new_task_id;
END;
$function$;
