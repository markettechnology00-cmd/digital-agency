# AI Workspace — Implementation Notes

Last reviewed: 2027-01-01

## Current architecture

- Frontend: static GitHub Pages at `/ai-workspace/`.
- Backend: Supabase project `olywfeourctsanwiudfz` (Singapore region).
- Auth: Supabase email/password; email confirmation is enabled.
- Database: public workspace, membership, profile, plan, subscription, agent entitlement, quota, task, workflow, integration, and activity-log tables. RLS is enabled on all reviewed public tables.
- Edge Functions:
  - `submit-task` — active, JWT verification enabled.
  - `start-workflow` — active, JWT verification enabled.
  - `run-ai-worker` — active, JWT verification enabled; intentionally returns `AI_WORKER_NOT_CONFIGURED` until the provider and budget are explicitly configured.

## Plans stored in the database

| Plan | Monthly price | Agent limit |
|---|---:|---:|
| Starter | $10 | 1 |
| Pro | $25 | 3 |
| Business | $50 | 5 |
| Pro Business | $100 | 10 |

The `monthly_quota` values are currently NULL. Do not enable paid task execution until quota values and the cost model are approved and configured.

## Completed technical foundations

- Workspace membership and profile creation on Auth signup.
- RLS policies for workspace-isolated reads and workflow writes.
- Integration table column grants hardened: authenticated users can read display fields only; `secret_reference`, `metadata`, and `external_account_id` are not readable.
- Worker RPCs use service-role-only execution grants.
- `enqueue_agent_task` subscription row assignment corrected (`SELECT s.* INTO sub_row`).
- Granted the worker only the required read columns on subscriptions, entitlements, agent catalog, and workflows; workspace membership remains read through the authenticated user client. Secret-bearing integrations columns remain inaccessible.
- Task and workflow queue lifecycle, retries, lease recovery, and workspace-scoped claim functions.
- Workflow graph validation checks node/edge references, duplicate node IDs, cycles, entitlement, plan agent limit, and quota.
- Edge Functions derive the acting user from the verified JWT rather than trusting a user ID from the request body.
- Frontend supports multi-agent ordered workflow drafts, reordering, a local no-cost pipeline preview, workspace-scoped workflow status controls for owners/admins, subscription / enabled-agent status, 60-second auto-refresh while the tab is visible, workflow-run history, task history, and a safe integration-status panel that never requests secret columns.
- GitHub Pages deployment for the latest frontend changes completed successfully.

## Not enabled / intentionally deferred

- AI provider execution: requires an approved provider, API key, model, output limits, and cost budget. Do not enable without explicit budget approval.
- Payment gateway and subscription webhooks: not configured.
- SMTP provider: still using Supabase's default email service; user has deferred paid services until February 2027.
- Social-platform OAuth and external editing integrations: not connected; require provider-specific review and credentials.
- Leaked Password Protection: disabled. Supabase documentation says this feature requires the Pro plan or above; the current project organization is on the Free plan. Do not upgrade or incur costs without approval. Reference: https://supabase.com/docs/guides/auth/password-security.
- Frontend JavaScript syntax check passed; GitHub Pages deployment for the monitoring update completed successfully.
- Rollback-only database end-to-end tests passed for agent task enqueue → claim → complete and workflow enqueue → claim → complete using mock-only result payloads; all temporary test data and quota changes were rolled back.
- Authenticated-role dashboard read checks passed for workspace, agent catalog, subscriptions, entitlements, workflows, task history, workflow-run history, and safe integration display columns.
- Service-role read checks passed for the minimal worker columns; task and workflow queue RPC execution remains service-role-only.
- Browser-side regression check of workflow status controls and the new history/integration panels is still pending a user-side refresh/session check.
- Production end-to-end execution test remains blocked until subscription/quota configuration and AI provider approval are complete.

## Migration inventory

The Supabase database reports these 25 applied migrations. The first 21 SQL source files are not currently present in this repository, so they remain an inventory rather than a restorable migration bundle. Migrations 22–25 have their SQL source saved in this repository.

1. `20270101093342_harden_task_submission_and_add_fk_indexes`
2. `20270101093802_add_secure_agent_task_queue_worker_rpcs`
3. `20270101093830_add_agent_task_lease_recovery`
4. `20270101093908_restrict_workflow_updates_to_workspace_admins`
5. `20270101093947_add_agent_queue_partial_indexes`
6. `20270101094001_remove_duplicate_agent_queue_index`
7. `20270101094204_tighten_catalog_table_grants`
8. `20270101094213_add_billing_and_workflow_integrity_constraints`
9. `20270101094309_audit_agent_worker_task_lifecycle`
10. `20270101094453_add_secure_workflow_run_submission`
11. `20270101094513_enforce_workflow_subscription_and_plan_limits`
12. `20270101094617_harden_workflow_graph_and_updated_timestamps`
13. `20270101094655_index_workflow_run_workspace_foreign_key`
14. `20270101094703_remove_duplicate_period_constraints`
15. `20270101095604_add_workflow_run_worker_lifecycle`
16. `20270101102449_move_rls_helper_private_and_add_workspace_scoped_claims`
17. `20270101102539_reserve_quota_units_for_workflow_nodes`
18. `20270101102703_fix_workflow_cycle_check_variable_ambiguity`
19. `20270101102716_fix_workflow_cycle_detection_walk_origin`
20. `20270101102816_harden_rls_event_trigger_search_path`
21. `20270101102907_count_unique_agents_for_workflow_plan_limit`
22. `20270101110000_restrict_integration_sensitive_column_reads`
23. `20270101140308_fix_agent_task_subscription_row_assignment`
24. `20270101140345_grant_worker_minimal_read_columns`
25. `20270101140624_remove_unneeded_worker_membership_read`

## Operational safety

- Never place a Supabase service-role key in frontend code.
- Keep Edge Function JWT verification enabled.
- Do not enable the AI worker while provider secrets or a cost budget are absent.
- Do not mark the platform production-ready until auth, billing, quota, integrations, security settings, and end-to-end tests are complete.
