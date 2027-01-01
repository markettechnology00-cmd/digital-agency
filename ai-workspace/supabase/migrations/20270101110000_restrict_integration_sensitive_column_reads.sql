-- Restrict authenticated reads on integration records to non-secret display fields.
-- Secret references, provider metadata, and external account identifiers remain server-only.
REVOKE SELECT ON TABLE public.integrations FROM authenticated;
REVOKE SELECT (
  id, workspace_id, provider, display_name, status,
  external_account_id, secret_reference, metadata,
  connected_by, created_at, updated_at
) ON TABLE public.integrations FROM authenticated;
GRANT SELECT (
  id, workspace_id, provider, display_name, status,
  connected_by, created_at, updated_at
) ON TABLE public.integrations TO authenticated;
