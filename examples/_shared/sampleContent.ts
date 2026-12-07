import { toPrettyJson, type OpenEditJSON } from '@openedit/core';
import { exampleDocument } from './exampleDocument';

/** Shared sample document for examples and (later) Playground reuse. */
export const EXAMPLE_JSON: OpenEditJSON = exampleDocument;

/** Compact HTML used by “Set Example HTML” in the interactive examples. */
export const EXAMPLE_HTML = [
  '<h2>Example document</h2>',
  '<p>This content was loaded with <strong>setHTML</strong>. Try <em>italic</em>, a ',
  '<a href="https://example.com" target="_blank" rel="noopener noreferrer nofollow">link</a>,',
  ' lists, and more.</p>',
  '<ul><li>Bullet one</li><li>Bullet two</li></ul>',
  '<blockquote><p>Same OpenEdit core — Standard HTML or React.</p></blockquote>',
].join('');

export function formatExampleJson(json: OpenEditJSON = EXAMPLE_JSON): string {
  return toPrettyJson(json);
}
