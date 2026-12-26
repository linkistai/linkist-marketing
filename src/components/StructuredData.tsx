/** Schema.org facts for search engines, written into the page as JSON-LD. `type` is the schema.org type. */
export function StructuredData({ type, ...facts }: { type: string } & Record<string, unknown>) {
  // An answer may hold a "<"; written as \u003c it can never close the script tag early.
  const json = JSON.stringify({ '@context': 'https://schema.org', '@type': type, ...facts }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
