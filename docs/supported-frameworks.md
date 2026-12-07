# Supported frameworks

OpenEdit ships as **one document engine**. First-class component packages wrap it; server and jQuery stacks use the same `@openedit/html` / `openedit.js` browser API.

| Stack | Package / path | How you mount |
| --- | --- | --- |
| **JavaScript / Standard HTML** | `@openedit/html` | `OpenEdit.create` / `openedit.js` |
| **Web Components** | `@openedit/element` | `<open-edit>` |
| **jQuery** | `@openedit/html` | `OpenEdit.create` inside `$()` |
| **Bootstrap** | `@openedit/html` | HTML API in Bootstrap layout |
| **React** | `@openedit/react` | `<OpenEdit />` |
| **Next.js** | `@openedit/react` | Client component + `<OpenEdit />` |
| **Vue** | `@openedit/vue` | `<OpenEdit />` |
| **Angular** | `@openedit/angular` | `<openedit-editor>` |
| **Svelte** | `@openedit/svelte` | `<OpenEdit />` |
| **Blazor** | `@openedit/html` | JS interop → `OpenEdit.create` |
| **Laravel** | `@openedit/html` | Blade + CDN/Vite |
| **Node.js + Express** | `@openedit/html` | Serve static `openedit.js` |
| **Rails** | `@openedit/html` | Importmap / Propshaft / CDN |

TipTap / ProseMirror are **bundled**. You do not install them.

## Universal rule

```text
1. Render an empty host element
2. Mount OpenEdit (package API for your stack)
3. On leave/unmount, destroy/unmount the editor
```

## Guides

| Guide | Path |
| --- | --- |
| JavaScript / Standard HTML | [standard-html.md](./standard-html.md) |
| Web Components | [web-components.md](./web-components.md) |
| jQuery | [jquery.md](./jquery.md) |
| Bootstrap | [bootstrap.md](./bootstrap.md) |
| React | [react.md](./react.md) |
| Next.js | [nextjs.md](./nextjs.md) |
| Vue | [vue.md](./vue.md) |
| Angular | [angular.md](./angular.md) |
| Svelte | [svelte.md](./svelte.md) |
| Blazor | [blazor.md](./blazor.md) |
| Laravel | [laravel.md](./laravel.md) |
| Node.js + Express | [express.md](./express.md) |
| Rails | [rails.md](./rails.md) |
