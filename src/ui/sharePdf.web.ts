/** Opens the browser's print window for the report alone, where it can be saved as a PDF. */
export async function sharePdf(html: string): Promise<void> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  frame.title = 'Report';
  frame.srcdoc = html;
  document.body.append(frame);
  await new Promise((r) => (frame.onload = r));
  frame.contentWindow!.onafterprint = () => frame.remove();
  frame.contentWindow!.print();
}
export function clearOldReports(): void {}
