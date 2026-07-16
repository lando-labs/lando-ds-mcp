# Maintainers

## Primary

- **Lando Labs** ([@lando-labs](https://github.com/lando-labs)) — project owner and primary maintainer.

## Scope

Maintainers steward:

- Tool contract (input schemas, output shapes, JSDoc, JSX-safety guarantees)
- Meta compatibility boundary (`^1.x` today; changes require an MCP major bump)
- Release cadence (semver, npm publishes, GitHub Releases)
- Public-API surfaces (`lando-ds://` URI scheme, MCP handshake identity, tool names)
- Contributor experience (issue triage, PR review, docs accuracy)

## Reaching us

- **Bugs / feature requests / questions**: [open an issue](https://github.com/lando-labs/lando-ds-mcp/issues).
- **Security-sensitive reports**: do not open a public issue. Contact via a security advisory on the repo instead: [Report a vulnerability](https://github.com/lando-labs/lando-ds-mcp/security/advisories/new).

## Related project maintainers

- [`@lando-labs/lando-ds`](https://github.com/lando-labs/lando-ds) — the design system this MCP reflects. Meta shape changes originate there; this MCP consumes them.
- [`@lando-labs/lando-ds-meta`](https://www.npmjs.com/package/@lando-labs/lando-ds-meta) — the metadata subpackage. Same maintainers as the DS.
