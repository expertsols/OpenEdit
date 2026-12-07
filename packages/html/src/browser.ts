/**
 * Browser IIFE entry for Standard HTML / CDN.
 * Exposes `OpenEdit.create(...)` and `OpenEdit.plugins` without React. Styles are inlined.
 */
import themeCss from '../../core/src/styles/theme.css?inline';
import editorCss from '../../core/src/styles/editor.css?inline';
import toolbarCss from '../../core/src/styles/toolbar.css?inline';
import mobileCss from '../../core/src/styles/mobile.css?inline';
import { create, builtInPlugins } from './create';

const STYLE_ID = 'openedit-injected-styles';

function injectStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = [themeCss, editorCss, toolbarCss, mobileCss].join('\n');
  document.head.appendChild(style);
}

injectStyles();

const OpenEdit = {
  create,
  plugins: builtInPlugins,
};

export default OpenEdit;
