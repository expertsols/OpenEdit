# Architecture

```text
                 Editor engine (bundled TipTap/ProseMirror)
                 │
   ┌─────────────┼─────────────┬──────────────┐
   │             │             │              │
@openedit/html  @openedit/react  @openedit/vue  @openedit/angular
OpenEdit.create  <OpenEdit />    <OpenEdit />   OpenEditComponent
openedit.js CDN
(zero deps)      (peer: React)   (peer: Vue)    (peer: Angular)
```

## Standalone rule

Each published package **bundles** TipTap, ProseMirror, styles, and OpenEdit internals.

| Package | Install | Extra libraries required |
| --- | --- | --- |
| `@openedit/html` | `npm i @openedit/html` | None |
| `@openedit/core` | `npm i @openedit/core` | None |
| `@openedit/react` | `npm i @openedit/react` | React (already in your app) |
| `@openedit/vue` | `npm i @openedit/vue` | Vue (already in your app) |
| `@openedit/angular` | `npm i @openedit/angular` | Angular (already in your app) |

CDN `openedit.js` needs **no npm packages at all**.

## Public APIs

| API | Package |
| --- | --- |
| `createOpenEdit(...)` | `@openedit/core` |
| `OpenEdit.create(...)` / `openedit.js` | `@openedit/html` |
| `<OpenEdit />` + ref | `@openedit/react` |
| `<OpenEdit />` | `@openedit/vue` |
| `<openedit-editor>` | `@openedit/angular` |
