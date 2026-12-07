# jQuery

Use the browser API. No jQuery plugin is required.

## CDN

```html
<div id="editor"></div>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
<script>
  $(function () {
    const editor = OpenEdit.create({
      element: '#editor',
      content: '<p>Hello jQuery</p>',
    });
    $('#get-html').on('click', () => alert(editor.getHTML()));
  });
</script>
```

Destroy on teardown: `editor.destroy()`.
