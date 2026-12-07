import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(process.cwd());

function read(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

describe('docs and framework examples', () => {
  it('ships the docs hub and support matrix', () => {
    expect(existsSync(join(root, 'docs/README.md'))).toBe(true);
    expect(existsSync(join(root, 'docs/supported-frameworks.md'))).toBe(true);
    expect(existsSync(join(root, 'docs/quick-start.md'))).toBe(true);

    const matrix = read('docs/supported-frameworks.md');
    expect(matrix).toContain('Standard HTML');
    expect(matrix).toContain('React');
    expect(matrix).toContain('Next.js');
    expect(matrix).toContain('Vue');
    expect(matrix).toContain('Angular');
    expect(matrix).toContain('Bootstrap');
  });

  it('ships copy-paste examples for major stacks', () => {
    const files = [
      'examples/README.md',
      'examples/hello.html',
      'examples/standard.html',
      'examples/react.tsx',
      'examples/bootstrap.html',
      'examples/nextjs/OpenEditClient.tsx',
      'examples/nextjs/README.md',
      'examples/vue/OpenEditEditor.vue',
      'examples/vue/README.md',
      'examples/angular/openedit.component.ts',
      'examples/angular/README.md',
      'examples/any-framework.md',
      'packages/core/package.json',
      'packages/html/package.json',
      'packages/react/package.json',
      'packages/vue/package.json',
      'packages/angular/package.json',
    ];

    for (const file of files) {
      expect(existsSync(join(root, file)), file).toBe(true);
    }

    expect(read('examples/nextjs/OpenEditClient.tsx')).toContain('"use client"');
    expect(read('examples/bootstrap.html')).toContain('bootstrap');
    expect(read('packages/vue/src/OpenEdit.vue')).toContain('onBeforeUnmount');
    expect(read('packages/angular/src/openedit.component.ts')).toContain('ngOnDestroy');
    expect(read('packages/html/package.json')).toContain('@openedit/html');
  });
});


