export type MentionItem = {
  id: string;
  label: string;
  detail?: string;
};

export type MentionItemsResolver =
  | MentionItem[]
  | ((query: string) => MentionItem[] | Promise<MentionItem[]>);

export type MentionsPluginOptions = {
  /** Trigger character (default `@`). */
  char?: string;
  /** Static list or async/sync query resolver. */
  items?: MentionItemsResolver;
  /** Allow creating a freeform mention from the current query. */
  allowAny?: boolean;
};

export const DEFAULT_MENTION_ITEMS: MentionItem[] = [
  { id: 'ada', label: 'Ada Lovelace', detail: 'Mathematician' },
  { id: 'alan', label: 'Alan Turing', detail: 'Computer science' },
  { id: 'grace', label: 'Grace Hopper', detail: 'Compiler pioneer' },
  { id: 'linus', label: 'Linus Torvalds', detail: 'Linux' },
  { id: 'margaret', label: 'Margaret Hamilton', detail: 'Apollo software' },
  { id: 'tim', label: 'Tim Berners-Lee', detail: 'WWW' },
];
