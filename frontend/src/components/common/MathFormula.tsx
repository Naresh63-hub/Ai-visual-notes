import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  expression: string;
  className?: string;
  displayMode?: boolean;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  expression,
  className = '',
  displayMode = true,
}) => {
  const html = useMemo(() => {
    if (!expression) return '';
    try {
      // Strip outer dollar signs if LLM wrapped in $ or $$
      let cleanExpr = expression.trim();
      if (cleanExpr.startsWith('$') && cleanExpr.endsWith('$')) {
        cleanExpr = cleanExpr.replace(/^\$+|\$+$/g, '').trim();
      }
      return katex.renderToString(cleanExpr, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return '';
    }
  }, [expression, displayMode]);

  if (!html) {
    return <span className={`font-mono ${className}`}>{expression}</span>;
  }

  return (
    <span
      className={`katex-math-wrapper ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
