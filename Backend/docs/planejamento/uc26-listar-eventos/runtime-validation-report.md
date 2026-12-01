# Runtime Validation Report

**Generated:** 2026-11-24\
**Target:** `C:\Users\boliv\Downloads\arena-xviii-backend`\
**Application type:** REST API only; no HTML/SPA or browser journey.

## Summary

| Step | Status | Exit code | Details |
|---|---|---:|---|
| Baseline | PASS | 0 | Build/lint pass; 21 unit/HTTP, 1 PostgreSQL integration and 2 E2E tests passed before edits. |
| Startup | PASS | n/a | `NODE_ENV=test`, `PORT=3101`, `node .\dist\main.js`; `GET /events` returned 200. |
| Build | PASS | 0 | `pnpm build`. |
| Unit and HTTP | PASS | 0 | `pnpm test`: 9 files, 33 passed. |
| PostgreSQL integration | PASS | 0 | `pnpm test:integration`: 1 file, 4 passed using isolated `TEST_DB_*`. |
| API E2E | PASS | 0 | `pnpm test:e2e`: 3 files, 18 passed with the in-memory provider. |
| Operational script, read-only | PASS | 0 | 15/15 checks with a `published` in-memory fixture, including exact item keys/date format. |
| Operational script, invalid URL | EXPECTED FAILURE | 1 | 0 passed, 15 failures against `http://127.0.0.1:9`; the script returned nonzero as required. |
| Docker image build and current API deployment | PASS | 0 | Stale container returned 404 for `/events`; `docker compose build api` (including `pnpm build`) passed, only `api` was recreated, and `/events` returned 200. |
| Full containerized script | PASS | 0 | 35 checks passed, 0 failed. One `planning` record was inserted and verified in PostgreSQL. |
| Containerized durability | PASS | 0 | 38 checks passed, 0 failed. One `planning` record was inserted; full row matched after restarting only `api`. PostgreSQL remained healthy and its start time did not change. |
| Development published-event availability | LIMITATION | n/a | `GET /events` returned 200 with `total=0` before and after the scripts. No published event was available; no existing data was modified and UC02 was not implemented. |
| UC26 YAML reports | PASS | 0 | PyYAML parsed `batch-report.yaml` and `checkpoints/tasks-to-impl.yaml` as top-level mappings. |

The durability run printed a transient `curl: (52) Empty reply from server` during API restart; the script's readiness loop subsequently received HTTP 200, and all 38 checks passed. The PostgreSQL container kept its original start time and remained healthy. The final YAML validation was also completed. Earlier unit/HTTP, integration, E2E, and lint runs were not repeated.

## Environment and isolation

- Node.js: `v24.21.0`.
- `node_modules` existed; no dependency manifest changed, so dependencies were not reinstalled.
- The test database configuration was verified without displaying credentials: test database name and user differ from development, the name identifies a test database, and Compose showed `postgres-test` healthy on the test port.
- PostgreSQL integration tests use `TEST_DB_*`; new UC26 fixtures are scoped to rollback transactions. The existing persistence integration test saves one UUID-scoped fixture per suite invocation without cleanup; this task invoked that suite five times, adding five test-only rows. No existing row was deleted.
- E2E uses `NODE_ENV=test` and in-memory storage; test-mode runtime startup also omitted TypeORM. Those test runs did not write to the development database. The separately authorized containerized checks made the two documented inserts and restarted only the API for durability.
- With authorization, the two full containerized invocations inserted one `planning` record each. Their IDs were `34fc8c99-e0e3-484b-882e-53316e63b63c` and `1d2d8722-a5d7-41c3-a592-6cb396583c60`; both were confirmed in PostgreSQL. The durability script compared its created row's complete JSON representation before and after API restart. No existing row was updated or deleted.
- The database had no eligible published events: live listing `total` was zero both before and after the scripts. The new verification rows remained `planning`; no data was published or prepared for UC02.
- Bash is WSL. Its `localhost` did not reach a Windows-hosted test server; the WSL default gateway was used as `BASE_URL` from inside Bash.

## Coverage and gaps

- `GET /events` was exercised as an anonymous public route.
- The tests cover setup with in-memory/PostgreSQL fixtures, request, response, and read-back; the listing itself performs no writes.
- An authentication-failure flow is not applicable: the approved contract is public and requires no credentials.
- Browser E2E is not applicable to this API-only service; HTTP E2E and real PostgreSQL integration were used.
- The full Compose script and durability mode both completed after explicit authorization: 35/35 and 38/38 checks passed, respectively. Live development listing remained empty because the database had no published events; isolated integration/E2E fixtures cover published results.

## Issues

| Severity | Description | Status |
|---|---|---|
| Informational | The first local startup attempt used `dist\src\main.js`; actual Nest output is `dist\main.js`. The subsequent test-mode startup passed. | Resolved |
| Informational | WSL Bash could not reach Windows `localhost`; using the WSL host gateway allowed the read-only script to pass. | Resolved |
| Informational limitation | No published events were available in the development database, so live container checks verified the empty-list contract rather than a returned published item. Published-item behavior is covered by isolated integration/E2E tests. | Recorded; no data was published or modified |
