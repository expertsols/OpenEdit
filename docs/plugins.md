# Plugins

OpenEdit has a first-class plugin API. TipTap extensions stay an implementation detail — apps and UI talk to **OpenEdit commands and contributions**.

## Bundled Standard HTML plugins

The CDN / `OpenEdit.create` UI shell loads these by default:

| Plugin | Trigger / UI |
| --- | --- |
| `openedit.characterCount` | Live status-bar word/character count |
| `openedit.callouts` | Insert → Callout…, `/callout` |
| `openedit.embeds` | Insert → Embed…, `/embed` |
| `openedit.mentions` | Type `@` |
| `openedit.slashCommands` | Type `/` |
| `openedit.findReplace` | Edit → Find and replace… (`Ctrl/Cmd+F` / `Ctrl/Cmd+H`) |

```js
OpenEdit.plugins.callouts;
OpenEdit.plugins.embeds;
OpenEdit.plugins.mentions;
OpenEdit.plugins.slashCommands;
OpenEdit.plugins.findReplace;
```

## Slash commands

Type `/` in the editor to insert blocks (headings, lists, callouts, embeds, table, …).

```js
OpenEdit.create({
  element: '#editor',
  slashCommands: {
    items: (query, editor) => {
      // return custom SlashCommandItem[]
      return [];
    },
  },
});
```

## Mentions

Type `@` to mention people/tags. Override the directory:

```js
OpenEdit.create({
  element: '#editor',
  mentions: {
    items: async (query) => {
      const res = await fetch('/api/users?q=' + encodeURIComponent(query));
      return res.json(); // [{ id, label, detail? }]
    },
  },
});
```

## Callouts

Insert an admonition block (`info`, `note`, `success`, `warning`, `danger`):

```js
editor.runCommand('insert.callout.warning');
```

## Embeds

Safe YouTube / Vimeo iframes (youtube-nocookie) or a link card for other https URLs:

```js
editor.runCommand('insert.embed');
// or TipTap: editor.commands.setEmbed({ src: 'https://youtu.be/…' })
```

## Find & replace

```js
editor.runCommand('tools.findReplace');
```

## Author a plugin

```js
const helloPlugin = {
  name: 'acme.hello',
  version: '1.0.0',
  commands: {
    'tools.hello': (ctx) => {
      ctx.setStatus?.('Hello from a plugin');
      return true;
    },
  },
  menus: [
    {
      menu: 'tools',
      items: [{ type: 'item', id: 'hello', label: 'Say hello', command: 'tools.hello' }],
    },
  ],
};

OpenEdit.create({
  element: '#editor',
  plugins: [helloPlugin],
});
```

## Plugin shape

| Field | Purpose |
| --- | --- |
| `name` | Unique id (first registration wins on duplicates) |
| `version` | Optional semver string |
| `extensions` | TipTap `Extensions` or `(ctx) => Extensions` |
| `commands` | `Record<string, (ctx, ...args) => void \| boolean>` |
| `menus` | Contributions to File / Edit / View / Insert / Format / Tools / Table / Help |
| `toolbar` | Extra Standard HTML toolbar buttons |
| `setup` | `( { editor, options } ) => disposer` after mount |

## Instance helpers

| Method | Description |
| --- | --- |
| `runCommand(name, extras?)` | Run a plugin command; returns `true` if handled |
| `getPlugins()` | `{ name, version? }[]` |
| `getContributions()` | `{ menus, toolbar, commands }` |

The built-in starter (`openedit.starter`) always loads first and owns the default document schema.
