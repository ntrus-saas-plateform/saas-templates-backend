# Edge administrator IAM and Keycloak

Edge administrator roles and permissions are authoritative in the Edge control-plane database. The isolated `edge-admin` Keycloak realm provides authentication and identity lifecycle only; application permissions are not mirrored into Keycloak groups or realm roles.

## Provisioning prerequisites

The Edge API uses a confidential service account in the `edge-admin` realm to create invited identities, send required-action emails, and enable or disable accounts. The realm export gives `edge-admin-api` only the `query-users`, `view-users`, and `manage-users` realm-management roles. Do not reuse the Business Backend/ERP Keycloak client or its secret.

Configure these values through the deployment secret manager:

- `EDGE_KEYCLOAK_ADMIN_ENABLED=true`
- `EDGE_KEYCLOAK_ADMIN_REALM=edge-admin`
- `EDGE_KEYCLOAK_ADMIN_CLIENT_ID=edge-admin-api`
- `EDGE_KEYCLOAK_ADMIN_CLIENT_SECRET=<secret configured on this realm client>`
- `KEYCLOAK_ADMIN_URL=<Keycloak base URL>`
- `PUBLIC_EDGE_APP_URL=<public Edge URL>/edge`

Keep the client secret out of source control. Configure SMTP on Keycloak so its `VERIFY_EMAIL` and `UPDATE_PASSWORD` required-action email can be delivered. The redirect URI `/edge/accept-invitation` must be allowed for `edge-admin-web`.

The invitation API stores only a hash of the single-use token and never returns the token to the administrator console. Acceptance requires a valid Edge-realm JWT whose verified email matches the invitation. The invitation page preserves its return path across the PKCE login flow.

Suspension and deactivation revoke Edge workspace sessions and disable the matching Keycloak identity. Reinstatement enables the identity before restoring the active Edge administrator state. Edge account state remains fail-closed if Keycloak is unavailable: a failed deactivation stays `DEACTIVATION_PENDING` and can be retried; a suspended administrator can have the suspension reapplied from their detail page.

The directory's **last access** is updated by the authenticated Edge request guard, with in-process and database throttling to at most one timestamp write per administrator every five minutes. **Last activity** is the latest matching Edge audit event where the administrator was the actor or subject; it is not a Keycloak sign-in history.

## Service identities and runtime policy

Service identities provision confidential clients in the isolated Edge realm. The API stores only a managed secret reference in the control plane; the generated client secret is returned once on create or rotation and is never included in audit records or list responses. Rotation uses Keycloak's client-secret endpoint, stores the replacement before committing credential metadata, and suspends the identity if persistence fails. A suspended identity can be rotated and then explicitly reactivated. Revocation disables the Keycloak client and attempts to remove every managed secret reference.

The `EDGE_SECURITY_BASELINE` policy accepts schema version 1 only: MFA, privileged-access approval, and separation of duties must remain enabled; `maxSessionAgeMinutes` is configurable from 5 to 1440 (default 480). Draft versions are validated before storage, require a different administrator to approve them, and do not replace the currently enforced version until their effective time. Once active, Edge authentication checks the JWT age and requires an `amr` method of `otp`, `mfa`, `hwk`, or `webauthn`.

Access-review assignments and privileged-access approvals enqueue transactional IAM notifications. A distributed scheduled worker also queues one reminder for each assigned review due within 24 hours, sends only allow-listed templates, and records `SENT`, `FAILED`, or `SKIPPED` outcomes with bounded retries; unknown event types and recipients without an active email are skipped. The configured mail provider must be available for delivery.

Service tokens are supported only on the dedicated workflow-worker heartbeat, claim, renew, complete, and fail routes. Each service identity is limited to the single `platform:workflow:worker` permission and an explicit allow-list of registered workflow handler keys; claims are always constrained to those keys and the server derives the worker ID from the authenticated service identity. Service tokens cannot access administrator APIs, read worker inventories, or use workspace sessions. Additional service-token route families require a separate resource-scope design and allow-list.

## Database rollout

Apply the normal control-plane migration sequence through `176_edge_iam_service_resource_scopes.sql`. Migration `164_edge_iam_permission_scopes.sql` classifies permissions as global, vertical, or both from the existing system-role grants. Role mutations reject unknown permissions and permissions that do not match the role's scope. The invitation lifecycle and directory export migrations add deduplication/audit and the dedicated export permission. Migration 175 links service identities to Keycloak clients and adds notification delivery retry metadata; migration 176 adds the service identity's workflow-handler allow-list. Review and test migrations on a disposable or staging database before deployment; this repository change does not run them against Neon.
