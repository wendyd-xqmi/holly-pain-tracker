import { Directory, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Makes the PDF on the phone, then opens Android's share menu. Nothing is sent until the person picks an app. */
export async function sharePdf(html: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html, width: 595, height: 842 });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share your report' });
}

/**
 * Shared PDFs are not encrypted, and the app they went to may still be reading them just after sharing.
 * So old ones are cleared from the app's private cache the next time it opens.
 */
export function clearOldReports(): void {
  try {
    const dir = new Directory(Paths.cache, 'Print');
    if (dir.exists) dir.delete();
  } catch { /* Tried again next time. */ }
}
