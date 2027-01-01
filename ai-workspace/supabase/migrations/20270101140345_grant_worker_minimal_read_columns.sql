GRANT SELECT (workspace_id, user_id, role)
ON TABLE public.workspace_members TO service_role;

GRANT SELECT (workspace_id, plan_code, status, current_period_start, current_period_end, created_at)
ON TABLE public.subscriptions TO service_role;

GRANT SELECT (workspace_id, agent_code, enabled)
ON TABLE public.user_agents TO service_role;

GRANT SELECT (code, active)
ON TABLE public.agents TO service_role;

GRANT SELECT (id, workspace_id, definition)
ON TABLE public.workflows TO service_role;
