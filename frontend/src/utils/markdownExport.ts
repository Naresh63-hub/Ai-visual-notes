import { NoteDocument } from '../types';

export function generateMarkdown(doc: NoteDocument): string {
  if (!doc) return '';

  const lines: string[] = [];

  // Title & Metadata
  lines.push(`# ${doc.title || 'Visual Study Notes'}`);
  lines.push('');
  const category = doc.pages?.[0]?.content?.categoryBadge || 'Study Notes';
  lines.push(`> **Category:** ${category} | **Style:** ${doc.style || 'Handwritten'} | **Pages:** ${doc.pageCount || doc.pages?.length || 1}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  doc.pages.forEach((page, pIdx) => {
    const pageNum = page.pageNumber || pIdx + 1;
    const content = page.content;

    if (doc.pages.length > 1) {
      lines.push(`## Page ${pageNum}: ${content.pagePartTitle || content.topicTitle || `Part ${pageNum}`}`);
      lines.push('');
    }

    if (content.topicSubtitle) {
      lines.push(`*${content.topicSubtitle}*`);
      lines.push('');
    }

    // 1. Definition & Foundations
    if (content.definition) {
      lines.push('### 1. Definition & Foundations');
      lines.push(content.definition);
      lines.push('');
      if (content.purpose) {
        lines.push(`**Purpose:** ${content.purpose}`);
        lines.push('');
      }
    }

    // 2. Core Concept
    if (content.mainIdea || content.simpleExplanation) {
      lines.push('### 2. Core Concept & Mechanism');
      lines.push(content.mainIdea || content.simpleExplanation || '');
      lines.push('');
    }

    // 3. Sections
    if (content.sections && content.sections.length > 0) {
      content.sections.forEach((sec) => {
        lines.push(`### ${sec.heading}${sec.badge ? ` [${sec.badge}]` : ''}`);
        if (sec.content) {
          lines.push(sec.content);
          lines.push('');
        }
        if (sec.bulletPoints && sec.bulletPoints.length > 0) {
          sec.bulletPoints.forEach((bp) => lines.push(`* ${bp}`));
          lines.push('');
        }
      });
    }

    // 4. Comparison Table
    if (content.comparisonTable && content.comparisonTable.headers?.length) {
      lines.push(`### ${content.comparisonTable.title || 'Comparison Table'}`);
      lines.push('');
      lines.push(`| ${content.comparisonTable.headers.join(' | ')} |`);
      lines.push(`| ${content.comparisonTable.headers.map(() => '---').join(' | ')} |`);
      content.comparisonTable.rows.forEach((row) => {
        lines.push(`| ${row.join(' | ')} |`);
      });
      lines.push('');
      if (content.comparisonTable.conclusion) {
        lines.push(`> **Note:** ${content.comparisonTable.conclusion}`);
        lines.push('');
      }
    }

    // 5. Formula
    if (content.formula) {
      lines.push(`### Formula: ${content.formula.title || 'Mathematical Formulation'}`);
      lines.push('');
      lines.push('```latex');
      lines.push(content.formula.latex || content.formula.expression || '');
      lines.push('```');
      lines.push('');
      if (content.formula.explanation) {
        lines.push(content.formula.explanation);
        lines.push('');
      }
      if (content.formula.variables && content.formula.variables.length > 0) {
        lines.push('**Variables:**');
        content.formula.variables.forEach((v) => {
          lines.push(`- **${v.symbol}**: ${v.meaning}${v.unit ? ` (${v.unit})` : ''}`);
        });
        lines.push('');
      }
    }

    // 6. Worked Example
    if (content.example) {
      lines.push(`### Example: ${content.example.title}`);
      if (content.example.scenario) {
        lines.push(`*Scenario:* ${content.example.scenario}`);
        lines.push('');
      }
      if (content.example.stepByStep && content.example.stepByStep.length > 0) {
        content.example.stepByStep.forEach((step, si) => {
          lines.push(`${si + 1}. ${step}`);
        });
        lines.push('');
      }
      if (content.example.outputOrResult) {
        lines.push(`**Result:** ${content.example.outputOrResult}`);
        lines.push('');
      }
    }

    // 7. Algorithm & Pseudocode
    if (content.algorithm && content.algorithm.length > 0) {
      lines.push('### Algorithm Steps');
      content.algorithm.forEach((step, si) => {
        const text = step.instruction || step.action || '';
        const note = step.note || step.explanation || '';
        lines.push(`${step.stepNumber || si + 1}. **${text}**${note ? ` - ${note}` : ''}`);
      });
      lines.push('');
    }

    if (content.pseudocode) {
      lines.push('```pseudocode');
      lines.push(content.pseudocode);
      lines.push('```');
      lines.push('');
    }

    // 8. Complexity
    if (content.complexity) {
      lines.push('### Complexity Analysis');
      lines.push(`- **Time Complexity:** ${content.complexity.timeWorst || content.complexity.timeAverage || 'N/A'}`);
      lines.push(`- **Space Complexity:** ${content.complexity.space || 'N/A'}`);
      if (content.complexity.explanation) {
        lines.push(`- **Explanation:** ${content.complexity.explanation}`);
      }
      lines.push('');
    }

    // 9. Advantages & Limitations
    if ((content.advantages && content.advantages.length > 0) || (content.limitations && content.limitations.length > 0)) {
      lines.push('### Advantages & Limitations');
      if (content.advantages && content.advantages.length > 0) {
        lines.push('**Advantages:**');
        content.advantages.forEach((adv) => lines.push(`- [x] ${adv}`));
        lines.push('');
      }
      if (content.limitations && content.limitations.length > 0) {
        lines.push('**Limitations:**');
        content.limitations.forEach((lim) => lines.push(`- [ ] ${lim}`));
        lines.push('');
      }
    }

    // 10. Key Takeaways & Exam Tips
    if (content.keyPoints && content.keyPoints.length > 0) {
      lines.push('### Key Takeaways');
      content.keyPoints.forEach((kp) => lines.push(`* ${kp.point}`));
      lines.push('');
    }

    if (content.examTips && content.examTips.length > 0 && content.examTips[0].tip) {
      lines.push('### 💡 High-Yield Exam Tip');
      lines.push(`> ${content.examTips[0].tip}`);
      if (content.examTips[0].mnemonic) {
        lines.push(`> **Mnemonic:** ${content.examTips[0].mnemonic}`);
      }
      lines.push('');
    }

    if (pIdx < doc.pages.length - 1) {
      lines.push('---');
      lines.push('');
    }
  });

  return lines.join('\n');
}

export async function copyMarkdownToClipboard(doc: NoteDocument): Promise<boolean> {
  const md = generateMarkdown(doc);
  if (!md) return false;
  try {
    await navigator.clipboard.writeText(md);
    return true;
  } catch {
    return false;
  }
}

export function downloadMarkdownFile(doc: NoteDocument): void {
  const md = generateMarkdown(doc);
  if (!md) return;
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(doc.title || 'study_notes').replace(/[^a-zA-Z0-9_-]/g, '_')}.md`;
  link.click();
  URL.revokeObjectURL(url);
}
