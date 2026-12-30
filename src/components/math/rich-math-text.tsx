import { Fragment, type ReactNode } from "react";
import { MathFormula } from "./math-formula";

interface RichMathTextProps {
  content: string;
  className?: string;
}

/**
 * Lightweight, XSS-safe renderer for question prompts, hints, and narrations.
 * Supports:
 *   - Display math: $$...$$
 *   - Inline math:  $...$
 *   - Bold text:    **...**
 *   - Line breaks:  \n\n paragraphs
 *
 * Raw HTML is NEVER interpreted — prose renders exclusively as React text nodes.
 */
export function RichMathText({ content, className }: RichMathTextProps) {
  const paragraphs = content.split(/\n{2,}/);

  return (
    <div className={className}>
      {paragraphs.map((paragraph, pIdx) => (
        <p key={pIdx} className={pIdx > 0 ? "mt-3" : undefined}>
          {renderInlineTokens(paragraph, `p-${pIdx}`)}
        </p>
      ))}
    </div>
  );
}

const TOKEN_PATTERN = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*]+?\*\*)/g;

function renderInlineTokens(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(TOKEN_PATTERN);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
      return (
        <MathFormula
          key={key}
          displayMode
          latex={part.slice(2, -2).trim()}
        />
      );
    }
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      return <MathFormula key={key} latex={part.slice(1, -1).trim()} />;
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Preserve single newlines cleanly without raw HTML
    const lines = part.split("\n");
    if (lines.length === 1) {
      return <Fragment key={key}>{part}</Fragment>;
    }
    return (
      <Fragment key={key}>
        {lines.map((line, lIdx) => (
          <Fragment key={`${key}-l-${lIdx}`}>
            {lIdx > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </Fragment>
    );
  });
}
