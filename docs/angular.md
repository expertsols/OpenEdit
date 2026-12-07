# Angular

## Install

```bash
npm install @openedit/angular
```

## Use

```ts
import { Component } from '@angular/core';
import { OpenEditComponent } from '@openedit/angular';

@Component({
  standalone: true,
  imports: [OpenEditComponent],
  template: `
    <openedit-editor
      content="<p>Hello Angular</p>"
      (contentChange)="onChange($event)"
    />
  `,
})
export class PageComponent {
  onChange(change: { html: string }) {
    console.log(change.html);
  }
}
```

Package: [`packages/angular`](../packages/angular).
