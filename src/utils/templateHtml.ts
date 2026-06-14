const borderWidthPattern = /\b\d*\.?\d+(?:px|pt)\b/gi;
const borderStylePattern = /\b(?:double|medium|thick)\b/gi;
const styleAttributePattern = /style=(["'])(.*?)\1/gis;
const borderAttributePattern = /\sborder=(["'])(?:\d*\.?\d+|medium|thick)\1/gi;
const tableTagPattern = /<table\b([^>]*)>/gi;
const borderDeclarationPattern =
  /(border(?:-(?:top|right|bottom|left))?(?:-width)?\s*:\s*)([^;]*)(;?)/gi;

function normalizeBorderDeclaration(_match: string, property: string, value: string, suffix: string) {
  if (property.toLowerCase().includes('-width')) return `${property}1px${suffix}`;

  const normalized = value
    .replace(borderWidthPattern, '1px')
    .replace(borderStylePattern, (style) => (style.toLowerCase() === 'double' ? 'solid' : '1px'));

  return `${property}${normalized}${suffix}`;
}

export function normalizeTemplateTableBorders(html: string) {
  if (!html) return html;

  return html
    .replace(borderAttributePattern, ' border="1"')
    .replace(tableTagPattern, (_tag, attributes: string) => {
      if (/style=(["']).*?\1/is.test(attributes)) {
        const normalizedAttributes = attributes.replace(styleAttributePattern, (_attribute, quote: string, style: string) => {
          const tableStyles = [
            /border-collapse\s*:/i.test(style) ? '' : 'border-collapse: collapse;',
            /border-spacing\s*:/i.test(style) ? '' : 'border-spacing: 0;',
            style.trim(),
          ]
            .filter(Boolean)
            .join(' ');
          return `style=${quote}${tableStyles}${quote}`;
        });
        return `<table${normalizedAttributes}>`;
      }

      return `<table style="border-collapse: collapse; border-spacing: 0;"${attributes}>`;
    })
    .replace(styleAttributePattern, (_attribute, quote: string, style: string) => {
      const normalizedStyle = style.replace(borderDeclarationPattern, normalizeBorderDeclaration);
      return `style=${quote}${normalizedStyle}${quote}`;
    });
}
