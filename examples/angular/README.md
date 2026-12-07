# Angular + OpenEdit

## Install

```bash
npm install @openedit/angular
```

## Use

```ts
import { OpenEditComponent } from '@openedit/angular';

@Component({
  standalone: true,
  imports: [OpenEditComponent],
  template: `<openedit-editor [content]="html" (contentChange)="onChange($event)" />`,
})
export class PageComponent {
  html = '<p>Hello Angular</p>';
  onChange(change: { html: string }) {
    console.log(change.html);
  }
}
```

Package source: [`packages/angular`](../../packages/angular).
