# Node.js + Express

Serve `openedit.js` as a static asset and mount with Standard HTML.

```bash
npm install express @openedit/html
```

```js
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

app.use('/vendor/openedit', express.static(join(__dirname, 'node_modules/@openedit/html/dist')));
app.get('/', (_req, res) => {
  res.type('html').send(`<!doctype html>
<html>
  <body>
    <div id="editor"></div>
    <script src="/vendor/openedit/openedit.js"></script>
    <script>
      OpenEdit.create({ element: '#editor', content: '<p>Hello Express</p>' });
    </script>
  </body>
</html>`);
});

app.listen(3000);
```
