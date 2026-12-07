# Security policy

OpenEdit is a client-side editor. Treat anything a person pastes or imports as untrusted.

## Supported use

V1 has no server, account, or telemetry endpoint. Security reports are about the editor itself: HTML import, links, images, embeds, and anything else that could run or exfiltrate content in the browser.

The editor sanitizes pasted and imported HTML before ProseMirror's schema parses it. That pass removes scripts, embedded frames, event-handler attributes, and unsafe URLs. The schema is the second boundary: HTML export only contains marks and nodes the editor knows.

Links are limited to `http`, `https`, `mailto`, and relative URLs. Image sources are limited to `http`, `https`, and temporary `data:image` URLs for PNG, JPEG, GIF, and WebP. Integrator guidance (CSP, allowlists, hosting): [docs/security.md](./docs/security.md).

## Reporting

**Preferred:** use GitHub **Private vulnerability reporting** / Security Advisories on this repository (Security tab → Advisories → Report a vulnerability). Do not open a public issue that includes a working exploit.

If private reporting is unavailable on the fork you are using, email the maintainers listed on the repository profile and wait for acknowledgment before disclosing details.

Include:

- OpenEdit package version (`@openedit/html` / `@openedit/core`)
- Browser and OS
- A minimal document, paste payload, or `setHTML` string that shows the problem

We aim to acknowledge valid reports within **7 days** and to ship a fix or mitigation timeline with the acknowledgment when feasible.
