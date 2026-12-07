import { create, type OpenEditCreateOptions, type OpenEditInstance } from '@openedit/html';

export type { OpenEditCreateOptions, OpenEditInstance };
export type { OpenEditChange, OpenEditJSON, OpenEditTheme } from '@openedit/html';

const ATTR = {
  content: 'content',
  theme: 'theme',
} as const;

/**
 * `<open-edit>` custom element — mounts the same Standard HTML OpenEdit shell.
 *
 * @example
 * ```html
 * <script type="module" src="@openedit/element"></script>
 * <open-edit content="<p>Hello</p>" theme="auto"></open-edit>
 * ```
 */
export class OpenEditElement extends HTMLElement {
  static get observedAttributes() {
    return [ATTR.content, ATTR.theme];
  }

  #host: HTMLDivElement;
  #editor: OpenEditInstance | null = null;
  #ready = false;

  constructor() {
    super();
    this.#host = document.createElement('div');
    this.#host.className = 'openedit-element-host';
  }

  connectedCallback() {
    if (!this.contains(this.#host)) {
      this.appendChild(this.#host);
    }
    this.#mount();
    this.#ready = true;
  }

  disconnectedCallback() {
    this.#destroy();
    this.#ready = false;
  }

  attributeChangedCallback(name: string) {
    if (!this.#ready) return;
    if (name === ATTR.content || name === ATTR.theme) {
      this.#destroy();
      this.#mount();
    }
  }

  get editor(): OpenEditInstance | null {
    return this.#editor;
  }

  getHTML() {
    return this.#editor?.getHTML() ?? '';
  }

  setHTML(html: string) {
    this.#editor?.setHTML(html);
  }

  getJSON() {
    return this.#editor?.getJSON();
  }

  getText() {
    return this.#editor?.getText() ?? '';
  }

  clear() {
    this.#editor?.clear();
  }

  focus() {
    this.#editor?.focus('end');
  }

  #mount() {
    if (this.#editor) return;
    const content = this.getAttribute(ATTR.content) ?? '<p></p>';
    const theme = (this.getAttribute(ATTR.theme) as OpenEditCreateOptions['theme']) ?? 'auto';
    this.#editor = create({
      element: this.#host,
      content,
      theme,
      onChange: (change) => {
        this.dispatchEvent(
          new CustomEvent('openedit-change', {
            detail: change,
            bubbles: true,
            composed: true,
          }),
        );
      },
    });
  }

  #destroy() {
    this.#editor?.destroy();
    this.#editor = null;
    this.#host.replaceChildren();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'open-edit': OpenEditElement;
  }
}

export function defineOpenEditElement(tagName = 'open-edit'): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, OpenEditElement);
  }
}

defineOpenEditElement();

export default OpenEditElement;
