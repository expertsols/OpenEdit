# Next.js

## Install

```bash
npm install @openedit/react
```

## Use

OpenEdit is client-only. Wrap it in a Client Component:

```tsx
'use client';

import { OpenEdit } from '@openedit/react';

export function OpenEditClient() {
  return <OpenEdit content="<p>Hello Next.js</p>" theme="auto" />;
}
```

See [`examples/nextjs/`](../examples/nextjs/).
