# Accessibility

Phase 1 chrome accessibility for the Standard HTML shell and shared dialogs.

## Keyboard menubar (H1)

| Action | Result |
| --- | --- |
| `Tab` to menubar | Focus lands on a top-level menu (`File`, `Edit`, …) |
| `←` / `→` | Move between top-level menus (roving tabindex) |
| `Home` / `End` | First / last top-level menu |
| `↓` / `Enter` / `Space` | Open menu and focus first item |
| `↑` | Open menu and focus last item |
| In menu: `↑` / `↓` | Move between items |
| In menu: `←` / `→` | Jump to previous / next top-level menu |
| `Esc` | Close menu; focus returns to its menu button |

Smoke: open File with keyboard, move to Edit with `→`, close with `Esc`, confirm focus is on Edit.

## Dialogs (H2)

Preview, Embed, and Find/Replace:

- `role="dialog"` + `aria-modal="true"`
- Focus trap (Tab cycles inside)
- `Esc` closes
- Focus returns to the editor

## Screen-reader labels (H3)

Spot-check with NVDA (Windows) or VoiceOver (macOS/iOS):

- [ ] Menubar announced as “Editor menu”
- [ ] Toolbar announced as “Formatting”; icon buttons have names (Bold, Undo, …)
- [ ] Status region: view toggle “Rich text view” / “HTML source view”, status messages, word count
- [ ] Preview / Embed / Find dialogs announce title; errors use `alert` / assertive live where relevant
- [ ] Menu shortcuts are not double-spoken (visual shortcut is `aria-hidden`; `aria-keyshortcuts` when present)

## Contrast (H4)

Chrome tokens target **WCAG 2.1 AA** (≥ 4.5:1) for text and control labels on light and dark themes:

- Body / muted text on surface
- Pressed controls: `--oe-on-primary` on `--oe-primary`
- Hover soft fills keep text at `--oe-text` (not low-contrast primary-on-tint)

Automated check: `tests/contrast.test.ts`. Manual: toggle `theme: 'light' | 'dark'` and scan toolbar, menubar, status bar, and dialogs.

## Known gaps

- Full document contenteditable SR polish beyond chrome (ProseMirror defaults)
- Dense table / image context bars on very small viewports (see mobile readiness)
- Third-party embed iframes inherit player accessibility, not OpenEdit chrome

## Related

- [Browsers](./browsers.md)
- [Phase 1 readiness](./phase-1-readiness.md)
