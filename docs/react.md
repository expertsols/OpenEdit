# React

## Install

```bash
npm install @openedit/react
```

## Use

```tsx
import { useRef } from 'react';
import { OpenEdit, type OpenEditHandle } from '@openedit/react';

export function Writer() {
  const ref = useRef<OpenEditHandle>(null);

  return (
    <>
      <OpenEdit
        ref={ref}
        content="<p>Hello OpenEdit</p>"
        theme="auto"
        onChange={({ html }) => console.log(html)}
      />
      <button type="button" onClick={() => ref.current?.focus('end')}>
        Focus
      </button>
    </>
  );
}
```

## Notes

- `content` is **initial** content only (not a live controlled prop).
- Unmounting destroys the editor.
- Styles ship with the component via `@openedit/core`.

Interactive example: `npm run example:react`
