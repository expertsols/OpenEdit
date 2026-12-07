import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import {
  create,
  type ImageUploadHandler,
  type OpenEditChange,
  type OpenEditCreateOptions,
  type OpenEditInstance,
  type OpenEditJSON,
  type OpenEditPlugin,
  type OpenEditTheme,
} from '@openedit/html';

/**
 * Thin Angular adapter around `@openedit/html` (Standard HTML chrome).
 * For the React-first toolbar UI, use `@openedit/react` instead.
 */
@Component({
  selector: 'openedit-editor',
  standalone: true,
  template: `<div #host class="openedit-angular-host"></div>`,
})
export class OpenEditComponent implements AfterViewInit, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;

  @Input() content: OpenEditCreateOptions['content'] = '<p></p>';
  @Input() theme: OpenEditTheme = 'auto';
  @Input() placeholder?: string;
  @Input() editable = true;
  @Input() imageUpload?: ImageUploadHandler;
  @Input() plugins?: OpenEditPlugin[];

  @Output() contentChange = new EventEmitter<OpenEditChange>();
  @Output() editorError = new EventEmitter<Error>();

  private editor: OpenEditInstance | null = null;

  ngAfterViewInit(): void {
    this.editor = create({
      element: this.host.nativeElement,
      content: this.content,
      theme: this.theme,
      placeholder: this.placeholder,
      editable: this.editable,
      imageUpload: this.imageUpload,
      plugins: this.plugins,
      onChange: (change) => this.contentChange.emit(change),
      onError: (error) => this.editorError.emit(error),
    });
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
    this.editor = null;
  }

  getHTML(): string {
    return this.editor?.getHTML() ?? '';
  }

  getJSON(): OpenEditJSON | undefined {
    return this.editor?.getJSON();
  }

  getText(): string {
    return this.editor?.getText() ?? '';
  }

  setHTML(html: string): void {
    this.editor?.setHTML(html);
  }

  clear(): void {
    this.editor?.clear();
  }

  focus(): void {
    this.editor?.focus('end');
  }

  undo(): boolean {
    return this.editor?.undo() ?? false;
  }

  redo(): boolean {
    return this.editor?.redo() ?? false;
  }
}
