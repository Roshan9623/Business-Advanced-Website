/** Safe renderer for plain-text content: blank line = paragraph, "## " = heading, "- " = bullet list. No raw HTML is ever injected. */
export default function RichText({ text, className = '' }: { text?: string; className?: string }) {
  if (!text) return null;
  const blocks = text.replace(/\r\n/g, '\n').split(/\n{2,}/);
  return (
    <div className={`space-y-4 leading-relaxed text-slate-600 dark:text-slate-300 ${className}`}>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return <ul key={i} className="list-disc space-y-1 pl-6">{lines.map((l, j) => <li key={j}>{l.replace(/^\s*[-*]\s+/, '')}</li>)}</ul>;
        }
        if (b.startsWith('### ')) return <h3 key={i} className="pt-2 text-lg font-semibold">{b.slice(4)}</h3>;
        if (b.startsWith('## ')) return <h2 key={i} className="pt-4 text-2xl font-bold">{b.slice(3)}</h2>;
        return <p key={i} className="whitespace-pre-line">{b}</p>;
      })}
    </div>
  );
}
