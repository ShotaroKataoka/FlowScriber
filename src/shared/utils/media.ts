/**
 * Generate media URL using custom flowscriber:// protocol
 * This protocol dynamically serves files from user-selected output directory
 */

export function getMediaUrl(
  sessionId: string,
  type: 'video' | 'thumbnail',
  filename?: string
): string {
  if (type === 'video') {
    return `flowscriber://media/${sessionId}/video`;
  } else {
    if (!filename) {
      throw new Error('filename is required for thumbnail type');
    }
    return `flowscriber://media/${sessionId}/thumbnail/${filename}`;
  }
}
