# DS → MCP: Meta-Publish Dispatch Contract

**Owner**: `lando-ds-mcp` team · **Consumer**: `lando-ds` release workflow

This document is the coordination contract between the two repos. The MCP has a `repository_dispatch`-triggered workflow that auto-opens a version-bump PR whenever the DS publishes a new stable `@lando-labs/lando-ds-meta`. That workflow needs the DS's release pipeline to send it a dispatch event on each stable publish.

## What the DS side adds

Add ONE step to `.github/workflows/release.yml` in `lando-labs/lando-ds`, at the very end of the existing `release` job. Guard it exactly the same way the "Publish the meta artifact package" step is guarded, so it only fires on real stable publishes (not on "open Version Packages PR" runs).

```yaml
- name: Notify MCP of new meta publish
  if: steps.changesets.outputs.published == 'true'
  env:
    GH_TOKEN: ${{ secrets.MCP_DISPATCH_TOKEN }}
  run: |
    META_VERSION=$(node -p "require('./dist-meta/package.json').version")
    echo "Notifying lando-ds-mcp of meta v${META_VERSION}..."
    gh api \
      -X POST \
      -H "Accept: application/vnd.github+json" \
      /repos/lando-labs/lando-ds-mcp/dispatches \
      -f "event_type=ds-meta-published" \
      -F "client_payload[meta_version]=${META_VERSION}"
```

That's the entire DS-side change. No new workflow file, no new job — one step at the end of the `release` job.

## Why this fires only on stable

The `release` job in DS's `release.yml` publishes to the `latest` npm dist-tag when the "Version Packages" PR merges. The `publish-next` job — which publishes `next` snapshot prereleases on every changeset-carrying merge to main — is a **separate job** and does **not** get this step. So the dispatch fires exclusively on stable meta releases, matching the MCP-side contract that no snapshots should trigger a bump PR.

## Prerequisites (DS-side, one-time)

1. **Create a fine-grained PAT** on the account that will own the dispatch calls (usually the maintainer's account):
   - Scope: **only** `lando-labs/lando-ds-mcp` (do not grant on the DS repo)
   - Permissions: **Contents: write** (this is what `POST /repos/{owner}/{repo}/dispatches` requires; nothing else needed)
   - Expiration: whatever your policy allows; renew before it lapses
2. **Add it as a secret** in `lando-labs/lando-ds` repo settings → Secrets and variables → Actions:
   - Name: `MCP_DISPATCH_TOKEN`
   - Value: the PAT from step 1

## Event contract

```
Event type: ds-meta-published
Payload:
  client_payload.meta_version: string  (e.g. "0.60.0" — no `v` prefix)
```

The MCP-side workflow keys on the event type exactly. Do not send other event types to this endpoint from the DS's release flow.

## What the MCP side does with the dispatch

On receiving `ds-meta-published`, the MCP's `.github/workflows/auto-bump-on-ds-meta.yml`:

1. Reads `client_payload.meta_version` from the dispatch payload
2. Compares against the currently pinned `@lando-labs/lando-ds-meta` version in `package.json`
3. If the same → exits (idempotent no-op)
4. If different:
   - Bumps `package.json` dep range to `^<new-version>`
   - Runs `npm install` to update the lockfile
   - Bumps MCP's own version as a **MINOR** (e.g. `4.1.2 → 4.2.0`) — the DS team's meta releases are mostly minor content deltas, and a maintainer will manually downgrade to PATCH in the PR if warranted
   - Syncs the version string in `src/index.ts` (JSDoc, `Server({ version })`, startup banner)
   - Fetches the matching section from the DS's public `CHANGELOG.md` and embeds it in the MCP `CHANGELOG.md` entry
   - Opens a PR on a branch named `chore/auto-bump-meta-<version>` (so parallel bumps get parallel branches)
   - PR title: `[release] auto: bump @lando-labs/lando-ds-meta ^<old> → ^<new>`

A maintainer reviews + merges the PR; MCP's separate `publish.yml` workflow (tag-triggered, OIDC trusted-publish) handles the actual npm release.

## Failure modes + backpressure

- **PAT expired / revoked** → dispatch step fails; the DS's own publish still succeeded (no cascading failure). The MCP just doesn't get the auto-bump. A cron polling fallback is possible but not currently configured — a maintainer would notice on the next content-refresh cycle and open the PR manually.
- **MCP-side workflow errors** (e.g. DS `CHANGELOG.md` parse failure) → workflow marks the run failed in Actions; no PR opens. Falls back to manual bump.
- **Duplicate dispatches** (e.g. DS retries a failed publish) → branch name is deterministic per meta version; second dispatch is a no-op if the PR already exists (existing branch/PR is updated rather than duplicated).

## Not covered here

- Automerge of the auto-bump PR — deliberately excluded; maintainer review is the checkpoint.
- Prerelease / `next` snapshot dispatches — the DS's `publish-next` job doesn't get this step, and the MCP workflow won't act on them even if received.
- Cross-repo comment-back (e.g. commenting on the DS release when MCP has caught up) — nice-to-have, not in v1.

## Versioning of this contract

If either side needs to change the event shape, coordinate in an issue that references this file. Bump the "contract version" below when the change is breaking.

**Contract version**: 1.0 (initial)
