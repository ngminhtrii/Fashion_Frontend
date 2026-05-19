import React from "react";

type Props = { content: string; className?: string };

/** Lightweight markdown renderer for fashion articles (headings, lists, links, paragraphs). */
const BlogMarkdown: React.FC<Props> = ({ content, className = "" }) => {
  const blocks = content.split(/\n\n+/);

  return (
    <div className={`prose-fashion space-y-4 text-stone-700 leading-relaxed ${className}`}>
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={i}
              className="text-xl font-semibold text-stone-900 mt-8 first:mt-0 tracking-tight"
            >
              {trimmed.replace(/^##\s+/, "")}
            </h2>
          );
        }
        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={i} className="text-lg font-semibold text-stone-900 mt-6">
              {trimmed.replace(/^###\s+/, "")}
            </h3>
          );
        }
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const items = trimmed.split("\n").map((l) => l.replace(/^[-*]\s+/, ""));
          return (
            <ul key={i} className="list-disc pl-5 space-y-1 text-stone-600">
              {items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }

        const withLinks = trimmed.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, j) => {
          const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (m) {
            return (
              <a
                key={j}
                href={m[2]}
                className="text-stone-900 underline underline-offset-2 hover:text-amber-800"
              >
                {m[1]}
              </a>
            );
          }
          return <span key={j}>{part}</span>;
        });

        return (
          <p key={i} className="text-[15px]">
            {withLinks}
          </p>
        );
      })}
    </div>
  );
};

export default BlogMarkdown;
