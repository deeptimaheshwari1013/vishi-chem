import { useMemo } from "react";
import katex from "katex";
import "katex/contrib/mhchem";
import { cn } from "@/lib/utils";

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

/**
 * Safe KaTeX renderer (with mhchem chemistry support).
 * `trust: false` strictly prevents untrusted LaTeX macros (e.g. \href / \htmlId)
 * from introducing XSS vectors.
 */
export function MathFormula({
  latex,
  displayMode = false,
  className,
}: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: "ignore",
        trust: false,
        output: "htmlAndMathml",
      });
    } catch {
      return null;
    }
  }, [latex, displayMode]);

  if (!html) {
    return (
      <code className={cn("font-mono text-sm text-danger", className)}>
        {latex}
      </code>
    );
  }

  if (displayMode) {
    return (
      <div
        className={cn("my-2 overflow-x-auto text-ink", className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={cn("text-ink", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
