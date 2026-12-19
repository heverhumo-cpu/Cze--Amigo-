import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [html, account, privacy, terms, deletion, audit, runbook] = await Promise.all([
  read("index.html"),
  read("account-system.js"),
  read("docs/legal/PRIVACY_POLICY_DRAFT_ES.md"),
  read("docs/legal/TERMS_DRAFT_ES.md"),
  read("supabase/functions/delete-account/index.ts"),
  read("docs/LAUNCH_READINESS_AUDIT.md"),
  read("docs/ACCOUNT_DELETION_RUNBOOK.md")
]);

// Age gate must be present before application content is exposed.
assert.match(html, /id="age-gate"/);
assert.match(html, /ca-age-16-v1/);
assert.match(html, /age-gate\\.js/);

// Account deletion must call the authenticated server function and fail closed.
assert.match(account, /functions\\.invoke\\(["']delete-account["']/);
assert.match(account, /data\\?\\.success/);
assert.match(deletion, /auth\\.getUser\\(token\\)/);
assert.match(deletion, /auth\\.admin\\.deleteUser\\(userData\\.user\\.id\\)/);
assert.match(deletion, /SUPABASE_SECRET_KEYS/);
assert.match(deletion, /SUPABASE_PUBLISHABLE_KEYS/);
assert.match(deletion, /SUPABASE_SERVICE_ROLE_KEY/); // backward compatibility only
assert.match(deletion, /SUPABASE_ANON_KEY/); // backward compatibility only
assert.match(deletion, /503/);
assert.doesNotMatch(account, /SUPABASE_SECRET_KEYS|SUPABASE_SERVICE_ROLE_KEY|service_role/i);
assert.match(runbook, /versión 2/);
assert.match(runbook, /SUPABASE_SECRET_KEYS/);

// No removed AI backend should silently return to the client.
assert.doesNotMatch(html + account, /cze-amigo-ai\\.workers\\.dev|ai-config\\.js|ai-conversation/i);

// Prevent accidental publication of unfinished legal drafts.
assert.match(privacy, /NO PUBLICAR TODAVÍA/);
assert.match(terms, /NO PUBLICAR TODAVÍA/);
assert.match(privacy, /\\[PENDIENTE:/);
assert.match(terms, /PENDIENTE DE REVISIÓN JURÍDICA/);
assert.match(audit, /No marcar el lanzamiento comercial como listo/);

console.log("OK: age gate, authenticated account deletion, current server-side Supabase keys, removed AI backend and legal-draft publication guardrails.");
console.log("RELEASE BLOCKED: legal notices and account-deletion E2E are not yet verified.");
