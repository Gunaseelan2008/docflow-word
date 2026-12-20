import { Packer } from 'docx';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { sanitizeFilename } from '@/utils/htmlHelpers';
import { buildDocxDocument } from '@/utils/htmlToDocx';

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export async function exportDocumentAsDocx(
  title: string,
  html: string
): Promise<{ filename: string; uri?: string }> {
  const doc = buildDocxDocument(title, html);
  const filename = sanitizeFilename(title, 'docx');

  if (Platform.OS === 'web') {
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    return { filename };
  }

  const buffer = await Packer.toArrayBuffer(doc);
  const bytes = new Uint8Array(buffer);
  const targetFile = new File(Paths.cache, filename);
  if (targetFile.exists) {
    targetFile.delete();
  }
  targetFile.create({ overwrite: true });
  await targetFile.write(bytes);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(targetFile.uri, {
      mimeType: DOCX_MIME,
      dialogTitle: `Share ${filename}`,
      UTI: 'org.openxmlformats.wordprocessingml.document',
    });
  }

  return { filename, uri: targetFile.uri };
}
