# Blazor

Mount `@openedit/html` through JS interop. OpenEdit runs in the browser; Blazor owns the host element.

## wwwroot

Copy or CDN-link `openedit.js`, then in `_Host.cshtml` / `App.razor`:

```html
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
<script src="js/openedit-blazor.js"></script>
```

## JS helper (`wwwroot/js/openedit-blazor.js`)

```js
window.OpenEditBlazor = {
  create(id, content) {
    const el = document.getElementById(id);
    if (!el) throw new Error('Host missing: ' + id);
    el._oe = OpenEdit.create({ element: el, content: content || '<p></p>', theme: 'auto' });
  },
  getHtml(id) {
    return document.getElementById(id)?._oe?.getHTML() ?? '';
  },
  destroy(id) {
    const el = document.getElementById(id);
    el?._oe?.destroy();
    if (el) el._oe = null;
  },
};
```

## Razor

```razor
<div id="editor" @ref="editorRef"></div>

@code {
  ElementReference editorRef;
  [Inject] IJSRuntime JS { get; set; } = default!;

  protected override async Task OnAfterRenderAsync(bool firstRender)
  {
    if (firstRender)
      await JS.InvokeVoidAsync("OpenEditBlazor.create", "editor", "<p>Hello Blazor</p>");
  }

  public async ValueTask DisposeAsync()
    => await JS.InvokeVoidAsync("OpenEditBlazor.destroy", "editor");
}
```
