import { Node, mergeAttributes } from '@tiptap/core';

export type CalloutVariant = 'info' | 'note' | 'success' | 'warning' | 'danger';

export const CALLOUT_VARIANTS: CalloutVariant[] = [
  'info',
  'note',
  'success',
  'warning',
  'danger',
];

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    callout: {
      /**
       * Insert a callout (or update variant when the cursor is already inside one).
       * Prefer this for menus / slash commands — more reliable than wrap-only.
       */
      setCallout: (attrs?: { variant?: CalloutVariant }) => ReturnType;
      /** Wrap the current block(s) in a callout, or lift if already in one. */
      toggleCallout: (attrs?: { variant?: CalloutVariant }) => ReturnType;
      /** Lift the cursor out of a callout. */
      unsetCallout: () => ReturnType;
    };
  }
}

function normalizeVariant(value: unknown): CalloutVariant {
  return CALLOUT_VARIANTS.includes(value as CalloutVariant)
    ? (value as CalloutVariant)
    : 'info';
}

export const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,
  isolating: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      variant: {
        default: 'info' satisfies CalloutVariant,
        parseHTML: (element) =>
          normalizeVariant(
            element.getAttribute('data-oe-callout') ??
              element.getAttribute('data-variant'),
          ),
        renderHTML: (attributes) => ({
          'data-oe-callout': normalizeVariant(attributes.variant),
        }),
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'aside[data-oe-callout]' },
      { tag: 'div[data-oe-callout]' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'aside',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        class: 'oe-callout',
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setCallout:
        (attrs) =>
        ({ editor, commands }) => {
          const variant = normalizeVariant(attrs?.variant);

          // Already inside a callout → just change the variant.
          if (editor.isActive(this.name)) {
            return commands.updateAttributes(this.name, { variant });
          }

          // Selected text/blocks → wrap when ProseMirror allows it.
          const { empty } = editor.state.selection;
          if (!empty && commands.wrapIn(this.name, { variant })) {
            return true;
          }

          // Empty caret (menus, slash, toolbar) → always insert a real callout.
          // wrapIn often returns false here; insertContent is the reliable path.
          return commands.insertContent({
            type: this.name,
            attrs: { variant },
            content: [{ type: 'paragraph' }],
          });
        },

      toggleCallout:
        (attrs) =>
        ({ editor, commands }) => {
          const variant = normalizeVariant(attrs?.variant);
          if (editor.isActive(this.name)) {
            return commands.lift(this.name);
          }
          if (commands.wrapIn(this.name, { variant })) {
            return true;
          }
          return commands.insertContent({
            type: this.name,
            attrs: { variant },
            content: [{ type: 'paragraph' }],
          });
        },

      unsetCallout:
        () =>
        ({ commands }) =>
          commands.lift(this.name),
    };
  },

  addKeyboardShortcuts() {
    return {
      // Exit callout into a following paragraph
      'Mod-Enter': () => this.editor.commands.unsetCallout(),
      // Empty callout + Backspace at start → lift
      Backspace: () => {
        const { editor } = this;
        const { empty, $anchor } = editor.state.selection;
        if (!empty || !editor.isActive(this.name)) return false;
        if ($anchor.parentOffset !== 0) return false;
        if ($anchor.parent.content.size > 0) return false;
        // Only one empty paragraph inside the callout
        const depth = $anchor.depth;
        for (let d = depth; d > 0; d -= 1) {
          if ($anchor.node(d).type.name === this.name) {
            const callout = $anchor.node(d);
            if (callout.childCount === 1 && callout.firstChild?.content.size === 0) {
              return editor.commands.unsetCallout();
            }
            break;
          }
        }
        return false;
      },
    };
  },
});
