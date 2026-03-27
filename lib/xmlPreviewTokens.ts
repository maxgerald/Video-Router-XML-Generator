/**
 * Lightweight XML tokenization for preview syntax coloring (E3 / T3.04).
 * Not a full XML parser — sufficient for Videohub export previews.
 */

export type XmlPreviewTokenType = 'tag' | 'text' | 'comment';

export interface XmlPreviewToken {
  type: XmlPreviewTokenType;
  value: string;
}

export function tokenizeXmlForPreview(xml: string): XmlPreviewToken[] {
  const tokens: XmlPreviewToken[] = [];
  let i = 0;
  while (i < xml.length) {
    if (xml.startsWith('<!--', i)) {
      const end = xml.indexOf('-->', i + 4);
      if (end === -1) {
        tokens.push({ type: 'comment', value: xml.slice(i) });
        break;
      }
      tokens.push({ type: 'comment', value: xml.slice(i, end + 3) });
      i = end + 3;
      continue;
    }
    if (xml[i] === '<') {
      const end = xml.indexOf('>', i);
      if (end === -1) {
        tokens.push({ type: 'text', value: xml.slice(i) });
        break;
      }
      tokens.push({ type: 'tag', value: xml.slice(i, end + 1) });
      i = end + 1;
      continue;
    }
    const next = xml.indexOf('<', i);
    const chunk = next === -1 ? xml.slice(i) : xml.slice(i, next);
    if (chunk.length > 0) {
      tokens.push({ type: 'text', value: chunk });
    }
    i = next === -1 ? xml.length : next;
  }
  return tokens;
}
