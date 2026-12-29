/**
 * Renders a display heading with an optional italic serif accent phrase while
 * preserving exact accessible textContent.
 */
export default function EditorialTitle({ text = '', italicPart = '' }) {
  const safeText = String(text ?? '');
  const safeItalic = String(italicPart ?? '');

  if (!safeItalic) {
    return <>{safeText}</>;
  }

  const index = safeText.indexOf(safeItalic);
  if (index === -1) {
    return <>{safeText}</>;
  }

  const before = safeText.slice(0, index);
  const after = safeText.slice(index + safeItalic.length);

  return (
    <>
      {before}
      <em className="opt2-title-serif">{safeItalic}</em>
      {after}
    </>
  );
}
