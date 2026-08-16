---
name: Orval and Zod compatibility
description: OpenAPI integer schemas currently generate zod.int(), which is incompatible with the workspace's Zod 3 runtime.
---

Keep numeric API fields as OpenAPI `number` when generating Zod schemas in this workspace; the installed Zod 3 runtime does not expose `z.int()`.

**Why:** Orval emits `z.int()` for OpenAPI `integer`, but the workspace catalog currently resolves Zod 3, causing the generated library typecheck to fail.

**How to apply:** If the workspace upgrades to Zod 4, this workaround can be revisited; until then, use `number` at the contract boundary and enforce integer semantics in request validation or business logic where needed.