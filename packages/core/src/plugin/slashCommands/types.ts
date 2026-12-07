import type { Editor } from '@tiptap/core';

export type SlashCommandItem = {
  id: string;
  label: string;
  detail?: string;
  icon?: string;
  keywords?: string[];
  command: (editor: Editor) => void;
};

export type SlashCommandsPluginOptions = {
  items?: SlashCommandItem[] | ((query: string, editor: Editor) => SlashCommandItem[]);
};
