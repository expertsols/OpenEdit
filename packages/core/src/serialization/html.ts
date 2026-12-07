/** The editor HTML fragment is the interchange format. */
export function htmlFragment(html: string): string {
  return html;
}

export function downloadTextFile(filename: string, contents: string, type = 'text/html;charset=utf-8'): void {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
