import { tokenizeXmlForPreview } from '@/lib/xmlPreviewTokens';

describe('tokenizeXmlForPreview', () => {
  it('separates tags, text, and comments', () => {
    const xml = '<a>hi</a><!-- x --><b/>';
    const t = tokenizeXmlForPreview(xml);
    expect(t.some((x) => x.type === 'tag' && x.value === '<a>')).toBe(true);
    expect(t.some((x) => x.type === 'text' && x.value === 'hi')).toBe(true);
    expect(t.some((x) => x.type === 'comment' && x.value.includes('x'))).toBe(true);
  });
});
