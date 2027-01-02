// Filled in by public/account.js, so React leaves the inside alone.
export default function Account({ lang, row }) {
  return <sentinel-account lang={lang} row={row} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />;
}
