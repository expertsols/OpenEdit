import type { OpenEditJSON } from '../editor/editorTypes';

export function toPrettyJson(json: OpenEditJSON): string {
  return JSON.stringify(json, null, 2);
}
