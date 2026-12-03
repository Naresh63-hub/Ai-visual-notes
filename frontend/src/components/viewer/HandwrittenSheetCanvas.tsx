import React, { useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { PageContent, PaperStyle } from '../../types';
import { createPRNG } from '../../utils/handwritingVariation';

interface HandwrittenSheetCanvasProps {
  content: PageContent;
  paperStyle?: PaperStyle;
  pageNumber: number;
  totalPages: number;
}

const SHEET_W = 1240; // 150 DPI A4 width
const SHEET_H = 1754; // 150 DPI A4 height

const INKS_LIGHT = {
  title: '#1b3b8c',
  crimson: '#8c1d40',
  blue: '#1d4ed8',
  green: '#0f5c3a',
  body: '#1c1917',
  muted: '#57534e',
};

const INKS_DARK = {
  title: '#93c5fd',
  crimson: '#fda4af',
  blue: '#60a5fa',
  green: '#6ee7b7',
  body: '#e2e8f0',
  muted: '#94a3b8',
};

function cleanLatexForPen(expr: string): string {
  if (!expr) return '';
  return expr
    .replace(/\\left|\\right/g, '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\log_2/g, 'log₂')
    .replace(/\\log/g, 'log')
    .replace(/\\Sigma|\\sum/g, 'Σ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\theta|\\Theta/g, 'Θ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/[\${}]/g, '')
    .trim();
}

export const HandwrittenSheetCanvas: React.FC<HandwrittenSheetCanvasProps> = ({
  content,
  paperStyle = 'cream',
  pageNumber,
  totalPages,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [svgImage, setSvgImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const raw = content.diagram?.rawSvg;
    if (!raw || (content.diagram?.nodes && content.diagram.nodes.length >= 2)) {
      setSvgImage(null);
      return;
    }
    let cancelled = false;
    const clean = DOMPurify.sanitize(raw, { USE_PROFILES: { svg: true, svgFilters: true } });
    const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setSvgImage(img);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      if (!cancelled) setSvgImage(null);
      URL.revokeObjectURL(url);
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [content.diagram?.rawSvg, content.diagram?.nodes]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        if (document.fonts) {
          await document.fonts.load('400 28px Kalam');
          await document.fonts.load('700 32px Kalam');
          await document.fonts.ready;
        }
      } catch {
        // fallback cleanly
      }
      if (active) setFontsLoaded(true);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = paperStyle === 'chalkboard';
    const inks = isDark ? INKS_DARK : INKS_LIGHT;
    const rng = createPRNG(`sheet_${pageNumber}_${content.topicTitle || 'note'}_${paperStyle}`);

    // 1. Paint Realistic Paper Surface with Subtle Grain & Natural Lighting
    const paintPaper = () => {
      if (paperStyle === 'chalkboard') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, SHEET_W, SHEET_H);
      } else if (paperStyle === 'plain') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, SHEET_W, SHEET_H);
      } else {
        // Warm off-white / cream paper with subtle natural soft corner vignette lighting
        ctx.fillStyle = '#faf6eb';
        ctx.fillRect(0, 0, SHEET_W, SHEET_H);
        const rad = ctx.createRadialGradient(
          SHEET_W * 0.5,
          SHEET_H * 0.45,
          SHEET_W * 0.2,
          SHEET_W * 0.5,
          SHEET_H * 0.5,
          SHEET_H * 0.78
        );
        rad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        rad.addColorStop(0.7, 'rgba(245, 238, 220, 0.15)');
        rad.addColorStop(1, 'rgba(210, 198, 170, 0.35)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, SHEET_W, SHEET_H);
      }

      // Procedural subtle paper grain fibers
      const grainCount = isDark ? 1800 : 3200;
      for (let i = 0; i < grainCount; i++) {
        const gx = rng() * SHEET_W;
        const gy = rng() * SHEET_H;
        ctx.fillStyle = isDark
          ? `rgba(255,255,255,${(rng() * 0.03).toFixed(3)})`
          : `rgba(120,100,70,${(rng() * 0.045).toFixed(3)})`;
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }

      // Optional Ruled / Grid / Dots lines drawn softly under ink
      if (paperStyle === 'ruled') {
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
        ctx.lineWidth = 1.2;
        for (let ry = 130; ry < SHEET_H - 60; ry += 42) {
          ctx.beginPath();
          ctx.moveTo(0, ry);
          ctx.lineTo(SHEET_W, ry);
          ctx.stroke();
        }
        // Double red left margin
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.45)';
        ctx.beginPath();
        ctx.moveTo(86, 0);
        ctx.lineTo(86, SHEET_H);
        ctx.moveTo(91, 0);
        ctx.lineTo(91, SHEET_H);
        ctx.stroke();
      } else if (paperStyle === 'grid') {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        for (let gx = 32; gx < SHEET_W; gx += 32) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, SHEET_H);
          ctx.stroke();
        }
        for (let gy = 32; gy < SHEET_H; gy += 32) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(SHEET_W, gy);
          ctx.stroke();
        }
      } else if (paperStyle === 'dots') {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
        for (let dx = 32; dx < SHEET_W - 20; dx += 32) {
          for (let dy = 32; dy < SHEET_H - 20; dy += 32) {
            ctx.beginPath();
            ctx.arc(dx, dy, 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    // 2. Ballpoint Pen Stroke Helpers (Exact same pen stroke for lines, underlines, diagrams)
    const sketchyLine = (x1: number, y1: number, x2: number, y2: number, color: string, width = 2.0) => {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(4, Math.floor(dist / 28));
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = pass === 0 ? width : width * 0.55;
        ctx.globalAlpha = pass === 0 ? 0.88 : 0.35;
        ctx.beginPath();
        ctx.moveTo(x1 + (rng() - 0.5) * 1.2, y1 + (rng() - 0.5) * 1.2);
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const px = x1 + (x2 - x1) * t + (rng() - 0.5) * 1.6;
          const py = y1 + (y2 - y1) * t + (rng() - 0.5) * 1.6;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    const sketchyRect = (x: number, y: number, w: number, h: number, color: string, width = 2.0) => {
      sketchyLine(x, y, x + w, y, color, width);
      sketchyLine(x + w, y, x + w, y + h, color, width);
      sketchyLine(x + w, y + h, x, y + h, color, width);
      sketchyLine(x, y + h, x, y, color, width);
    };

    const sketchyArrow = (x1: number, y1: number, x2: number, y2: number, color: string, width = 1.9, doubleHead = false) => {
      sketchyLine(x1, y1, x2, y2, color, width);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const headLen = 10;
      sketchyLine(x2, y2, x2 - headLen * Math.cos(angle - 0.48), y2 - headLen * Math.sin(angle - 0.48), color, width);
      sketchyLine(x2, y2, x2 - headLen * Math.cos(angle + 0.48), y2 - headLen * Math.sin(angle + 0.48), color, width);
      if (doubleHead) {
        const rev = angle + Math.PI;
        sketchyLine(x1, y1, x1 - headLen * Math.cos(rev - 0.48), y1 - headLen * Math.sin(rev - 0.48), color, width);
        sketchyLine(x1, y1, x1 - headLen * Math.cos(rev + 0.48), y1 - headLen * Math.sin(rev + 0.48), color, width);
      }
    };

    // 3. Per-Character Organic Handwriting Renderer (every repeated e, a, t is subtly unique!)
    const drawHandwrittenSpan = (
      text: string,
      startX: number,
      baseY: number,
      fontSize: number,
      color: string,
      bold = false,
      lineDriftSlope = 0
    ): number => {
      if (!text) return startX;
      ctx.save();
      ctx.font = `${bold ? '700' : '400'} ${fontSize}px "Kalam", "Caveat", cursive, sans-serif`;
      ctx.fillStyle = color;
      ctx.textBaseline = 'alphabetic';

      let curX = startX;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const charW = ctx.measureText(ch).width;
        if (ch === ' ') {
          curX += charW + (rng() - 0.5) * 1.4;
          continue;
        }

        const jY = (rng() - 0.5) * 1.5 + (curX - startX) * lineDriftSlope;
        const jRot = (rng() - 0.5) * 0.042; // ±1.2° subtle natural glyph tilt
        const pressure = 0.85 + rng() * 0.13; // natural ballpoint ink variation

        ctx.save();
        ctx.translate(curX + charW * 0.5, baseY + jY);
        ctx.rotate(jRot);
        ctx.globalAlpha = pressure;
        ctx.fillText(ch, -charW * 0.5, 0);
        ctx.restore();

        curX += charW + (rng() - 0.45) * 0.45;
      }
      ctx.restore();
      return curX;
    };

    const wrapWords = (text: string, maxWidth: number, fontSize: number, bold = false): string[] => {
      ctx.save();
      ctx.font = `${bold ? '700' : '400'} ${fontSize}px "Kalam", "Caveat", cursive, sans-serif`;
      const words = text.trim().split(/\s+/);
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          if (current) lines.push(current);
          current = word;
        }
      }
      if (current) lines.push(current);
      ctx.restore();
      return lines;
    };

    paintPaper();

    const marginLeft = paperStyle === 'ruled' ? 112 : 92;
    const marginRight = 88;
    const contentWidth = SHEET_W - marginLeft - marginRight;
    const maxY = SHEET_H - 72;
    let y = 78;

    // Subtle page number in top right corner
    if (totalPages > 1) {
      drawHandwrittenSpan(`Page ${pageNumber}/${totalPages}`, SHEET_W - 195, 48, 20, inks.muted, false, 0);
    }

    // Main Title (Centered with double ballpoint underline on Page 1)
    const titleText = content.topicTitle || content.documentTitle || 'Study Notes';
    ctx.save();
    ctx.font = `700 ${pageNumber === 1 ? 46 : 34}px "Kalam", cursive, sans-serif`;
    const titleW = ctx.measureText(titleText).width;
    ctx.restore();

    const titleX = Math.max(marginLeft, (SHEET_W - titleW) / 2);
    const titleEndX = drawHandwrittenSpan(titleText, titleX, y, pageNumber === 1 ? 46 : 34, inks.title, true, -0.0015);
    sketchyLine(titleX - 8, y + 10, titleEndX + 8, y + 10, inks.title, 2.3);
    if (pageNumber === 1) {
      sketchyLine(titleX - 4, y + 18, titleEndX + 4, y + 18, inks.title, 1.8);
      y += 66;
    } else {
      y += 50;
    }

    let secNum = 1;

    const drawHeading = (headingText: string, color: string) => {
      if (y > maxY - 55) return false;
      const slope = (rng() - 0.5) * 0.003;
      const endX = drawHandwrittenSpan(headingText, marginLeft, y, 29, color, true, slope);
      sketchyLine(marginLeft, y + 8, Math.min(SHEET_W - marginRight, endX + 6), y + 8 + (endX - marginLeft) * slope, color, 1.9);
      y += 40;
      return true;
    };

    const drawParagraph = (text: string, indent = 28, fontSize = 24, maxW = contentWidth - 28) => {
      const lines = wrapWords(text, maxW, fontSize, false);
      for (const line of lines) {
        if (y > maxY) break;
        const slope = (rng() - 0.5) * 0.002;
        drawHandwrittenSpan(line, marginLeft + indent, y, fontSize, inks.body, false, slope);
        y += fontSize * 1.42;
      }
    };

    const drawBullet = (text: string, marker = '•', indent = 32, fontSize = 23.5, maxW = contentWidth - 36) => {
      if (y > maxY) return;
      // Split "Lead-in: rest" cleanly for 2-ink ballpoint style
      const match = text.match(/^([A-Za-z0-9\s/()+.,'-]{2,46}?)\s*(?::|—|–|-\s)\s*(.+)$/);
      const bulletX = marginLeft + indent;
      const textStartX = bulletX + 24;

      drawHandwrittenSpan(marker, bulletX, y, fontSize, inks.crimson, true, 0);

      if (match && !match[1].toLowerCase().startsWith('http')) {
        const leadIn = `${match[1]} - `;
        const rest = match[2];
        ctx.save();
        ctx.font = `700 ${fontSize}px "Kalam", cursive, sans-serif`;
        const leadW = ctx.measureText(leadIn).width;
        ctx.restore();

        if (leadW < maxW * 0.55) {
          const endLeadX = drawHandwrittenSpan(leadIn, textStartX, y, fontSize, inks.blue, true, 0);
          const firstLineAvail = Math.max(120, marginLeft + indent + maxW - endLeadX);
          const restWords = rest.trim().split(/\s+/);
          let firstLine = '';
          let splitIdx = 0;

          ctx.save();
          ctx.font = `400 ${fontSize}px "Kalam", cursive, sans-serif`;
          for (let wi = 0; wi < restWords.length; wi++) {
            const candidate = firstLine ? `${firstLine} ${restWords[wi]}` : restWords[wi];
            if (ctx.measureText(candidate).width <= firstLineAvail) {
              firstLine = candidate;
              splitIdx = wi + 1;
            } else {
              break;
            }
          }
          ctx.restore();

          if (firstLine) {
            drawHandwrittenSpan(firstLine, endLeadX + 2, y, fontSize, inks.body, false, 0);
            y += fontSize * 1.4;
          } else {
            y += fontSize * 1.4;
          }

          const remaining = restWords.slice(splitIdx).join(' ');
          if (remaining) {
            const remLines = wrapWords(remaining, maxW - 24, fontSize, false);
            for (const rl of remLines) {
              if (y > maxY) break;
              drawHandwrittenSpan(rl, textStartX, y, fontSize, inks.body, false, 0);
              y += fontSize * 1.4;
            }
          }
          return;
        }
      }

      const lines = wrapWords(text, maxW - 24, fontSize, false);
      for (const line of lines) {
        if (y > maxY) break;
        drawHandwrittenSpan(line, textStartX, y, fontSize, inks.body, false, 0);
        y += fontSize * 1.4;
      }
    };

    // 1. Introduction (Definition)
    if (content.definition) {
      if (drawHeading(`${secNum++}. Introduction`, inks.blue)) {
        drawParagraph(content.definition);
        y += 10;
      }
    }

    // Core Concept (only if populated)
    if (content.mainIdea || content.simpleExplanation) {
      if (drawHeading(`${secNum++}. Core Concept`, inks.crimson)) {
        drawParagraph(content.mainIdea || content.simpleExplanation || '');
        y += 10;
      }
    }

    // 2. Topic Sections
    if (content.sections && content.sections.length > 0) {
      for (let i = 0; i < content.sections.length; i++) {
        if (y > maxY - 60) break;
        const sec = content.sections[i];
        const hColor = i % 2 === 0 ? inks.crimson : inks.blue;
        if (!drawHeading(`${secNum++}. ${sec.heading}`, hColor)) break;

        if (sec.content) {
          drawParagraph(sec.content);
          y += 4;
        }
        if (sec.bulletPoints && sec.bulletPoints.length > 0) {
          for (const bp of sec.bulletPoints) {
            if (y > maxY - 25) break;
            drawBullet(bp);
          }
        }
        y += 12;
      }
    }

    // 3. Hand-Sketched Ballpoint Formula (no CSS card!)
    if (content.formula && y < maxY - 120) {
      const expr = cleanLatexForPen(content.formula.latex || content.formula.expression || '');
      if (expr) {
        const boxW = Math.min(contentWidth - 80, 760);
        const boxX = marginLeft + (contentWidth - boxW) / 2;
        const boxH = content.formula.explanation ? 122 : 88;
        sketchyRect(boxX, y, boxW, boxH, inks.blue, 2.0);

        const fTitle = content.formula.title || 'Formula';
        ctx.save();
        ctx.font = '700 22px "Kalam", cursive';
        const ftW = ctx.measureText(fTitle).width;
        ctx.font = '700 30px "Kalam", cursive';
        const exW = ctx.measureText(expr).width;
        ctx.restore();

        drawHandwrittenSpan(fTitle, boxX + (boxW - ftW) / 2, y + 30, 22, inks.crimson, true, 0);
        drawHandwrittenSpan(expr, boxX + Math.max(16, (boxW - exW) / 2), y + 70, 30, inks.title, true, 0);

        if (content.formula.explanation) {
          const exLines = wrapWords(content.formula.explanation, boxW - 40, 20, false);
          if (exLines[0]) {
            drawHandwrittenSpan(exLines[0], boxX + 20, y + 104, 20, inks.muted, false, 0);
          }
        }
        y += boxH + 20;
      }
    }

    // 4. Hand-Sketched Comparison Table (drawn directly with pen lines!)
    if (content.comparisonTable && content.comparisonTable.headers?.length && y < maxY - 150) {
      const tbl = content.comparisonTable;
      if (drawHeading(`${secNum++}. ${tbl.title || 'Comparison'}`, inks.crimson)) {
        const colCount = tbl.headers.length;
        const colW = contentWidth / colCount;
        const rowH = 44;

        // Header underline & columns
        for (let c = 0; c < colCount; c++) {
          drawHandwrittenSpan(tbl.headers[c], marginLeft + c * colW + 10, y + 26, 22, c === 0 ? inks.crimson : inks.blue, true, 0);
          if (c > 0) {
            sketchyLine(marginLeft + c * colW, y, marginLeft + c * colW, Math.min(maxY, y + rowH * (tbl.rows.length + 1)), inks.muted, 1.3);
          }
        }
        sketchyLine(marginLeft, y + rowH, marginLeft + contentWidth, y + rowH, inks.blue, 1.8);
        y += rowH;

        for (let r = 0; r < tbl.rows.length; r++) {
          if (y + rowH > maxY) break;
          const row = tbl.rows[r];
          for (let c = 0; c < colCount; c++) {
            const cellText = (row[c] || '').slice(0, 34);
            drawHandwrittenSpan(cellText, marginLeft + c * colW + 10, y + 28, 20.5, c === 0 ? inks.blue : inks.body, c === 0, 0);
          }
          sketchyLine(marginLeft, y + rowH, marginLeft + contentWidth, y + rowH, inks.muted, 1.1);
          y += rowH;
        }
        y += 18;
      }
    }

    // 5. Hand-Sketched Diagram (drawn with the EXACT SAME ballpoint ink stroke, or blended rawSvg!)
    if (content.diagram && y < maxY - 150) {
      const diag = content.diagram;
      const hasNodes = diag.nodes && diag.nodes.length >= 2;
      if (hasNodes) {
        const nodes = diag.nodes!.slice(0, 5);
        const dType = (diag.type || 'flowchart').toLowerCase();

        if (drawHeading(`${secNum++}. ${diag.title || 'Diagram'}`, inks.blue)) {
          if (dType.includes('layer')) {
            const boxW = 360;
            const boxH = 42;
            const gap = 24;
            const startX = marginLeft + (contentWidth - boxW) / 2;

            for (let i = 0; i < nodes.length; i++) {
              if (y + boxH > maxY) break;
              const nodeColor = i % 2 === 0 ? inks.blue : inks.crimson;
              sketchyRect(startX, y, boxW, boxH, nodeColor, 1.9);

              ctx.save();
              ctx.font = '700 22px "Kalam", cursive';
              const lw = ctx.measureText(nodes[i].label).width;
              ctx.restore();
              drawHandwrittenSpan(nodes[i].label, startX + Math.max(12, (boxW - lw) / 2), y + 29, 22, nodeColor, true, 0);

              if (i < nodes.length - 1 && y + boxH + gap < maxY) {
                sketchyArrow(startX + boxW / 2, y + boxH + 2, startX + boxW / 2, y + boxH + gap - 2, inks.body, 1.7, true);
              }
              y += boxH + gap;
            }
          } else if (dType.includes('hierarchy') || dType.includes('tree')) {
            const root = nodes[0];
            const children = nodes.slice(1);
            const rootW = 300;
            const rootH = 44;
            const rootX = marginLeft + (contentWidth - rootW) / 2;
            sketchyRect(rootX, y, rootW, rootH, inks.title, 2.0);
            ctx.save();
            ctx.font = '700 22px "Kalam", cursive';
            const rw = ctx.measureText(root.label).width;
            ctx.restore();
            drawHandwrittenSpan(root.label, rootX + Math.max(10, (rootW - rw) / 2), y + 29, 22, inks.title, true, 0);

            if (children.length > 0) {
              const railY = y + rootH + 22;
              const childGap = 24;
              const childW = Math.floor((contentWidth - (children.length - 1) * childGap) / children.length);
              const childH = 56;
              const childY = railY + 26;
              sketchyLine(marginLeft + contentWidth / 2, y + rootH, marginLeft + contentWidth / 2, railY, inks.body, 1.7);
              if (children.length > 1) {
                sketchyLine(marginLeft + childW / 2, railY, marginLeft + contentWidth - childW / 2, railY, inks.body, 1.7);
              }
              for (let ci = 0; ci < children.length; ci++) {
                const cx = marginLeft + ci * (childW + childGap);
                const cColor = ci % 2 === 0 ? inks.crimson : inks.blue;
                sketchyArrow(cx + childW / 2, railY, cx + childW / 2, childY - 2, inks.body, 1.6);
                sketchyRect(cx, childY, childW, childH, cColor, 1.8);
                const cLbl = children[ci].label.slice(0, 20);
                ctx.save();
                ctx.font = '700 20px "Kalam", cursive';
                const cw = ctx.measureText(cLbl).width;
                ctx.restore();
                drawHandwrittenSpan(cLbl, cx + Math.max(6, (childW - cw) / 2), childY + 35, 20, cColor, true, 0);
              }
              y = childY + childH + 18;
            } else {
              y += rootH + 18;
            }
          } else {
            const perRow = Math.min(3, nodes.length);
            const gap = 36;
            const boxW = Math.floor((contentWidth - (perRow - 1) * gap) / perRow);
            const boxH = 58;

            for (let i = 0; i < nodes.length; i++) {
              const row = Math.floor(i / perRow);
              const col = i % perRow;
              const bx = marginLeft + col * (boxW + gap);
              const by = y + row * (boxH + 34);
              if (by + boxH > maxY) break;

              const nColor = i % 2 === 0 ? inks.blue : inks.green;
              sketchyRect(bx, by, boxW, boxH, nColor, 1.8);

              const lbl = nodes[i].label.slice(0, 22);
              ctx.save();
              ctx.font = '700 20px "Kalam", cursive';
              const lw = ctx.measureText(lbl).width;
              ctx.restore();
              drawHandwrittenSpan(lbl, bx + Math.max(8, (boxW - lw) / 2), by + 36, 20, nColor, true, 0);

              if (i < nodes.length - 1 && col < perRow - 1) {
                sketchyArrow(bx + boxW + 2, by + boxH / 2, bx + boxW + gap - 2, by + boxH / 2, inks.body, 1.7);
              }
            }
            const totalRows = Math.ceil(nodes.length / perRow);
            y += totalRows * (boxH + 34) + 10;
          }
        }
      } else if (svgImage) {
        if (drawHeading(`${secNum++}. ${diag.title || 'Diagram'}`, inks.blue)) {
          const aspect = (svgImage.naturalHeight || 220) / Math.max(1, svgImage.naturalWidth || 620);
          const drawW = Math.min(contentWidth, 940);
          const drawH = Math.min(maxY - y - 20, drawW * aspect);
          if (drawH > 60) {
            ctx.save();
            if (!isDark) {
              ctx.globalCompositeOperation = 'multiply';
            }
            ctx.drawImage(svgImage, marginLeft + (contentWidth - drawW) / 2, y, drawW, drawH);
            ctx.restore();
            y += drawH + 16;
          }
        }
      }
    }

    // 6. Worked Example / Algorithm (if present and fits cleanly)
    if (content.example && y < maxY - 120) {
      if (drawHeading(`${secNum++}. Example: ${content.example.title}`, inks.green)) {
        if (content.example.scenario) {
          drawParagraph(content.example.scenario);
        }
        if (content.example.stepByStep) {
          content.example.stepByStep.slice(0, 4).forEach((s, idx) => {
            if (y < maxY - 25) drawBullet(s, `${idx + 1}.`);
          });
        }
        if (content.example.outputOrResult && y < maxY - 25) {
          drawHandwrittenSpan(`Result: ${content.example.outputOrResult}`, marginLeft + 28, y + 6, 23, inks.green, true, 0);
          y += 38;
        }
      }
    }

    if (content.algorithm && content.algorithm.length > 0 && y < maxY - 100) {
      if (drawHeading(`${secNum++}. Algorithm Steps`, inks.blue)) {
        content.algorithm.slice(0, 5).forEach((st, idx) => {
          if (y < maxY - 25) {
            const line = `${st.instruction || st.action || ''}${st.note || st.explanation ? `: ${st.note || st.explanation}` : ''}`;
            drawBullet(line, `${st.stepNumber || idx + 1}.`);
          }
        });
      }
    }

    // Continuation cue at bottom right
    if (content.continuesOnNextPage && y < SHEET_H - 25) {
      drawHandwrittenSpan('Continued on next page →', SHEET_W - 310, SHEET_H - 36, 21, inks.blue, true, 0);
    }
  }, [content, paperStyle, pageNumber, totalPages, fontsLoaded, svgImage]);

  return (
    <div className="w-full max-w-[800px] mx-auto shadow-page border border-slate-200/80 overflow-hidden bg-[#faf6eb]">
      <canvas
        id={`ink-sheet-canvas-${pageNumber}`}
        ref={canvasRef}
        width={SHEET_W}
        height={SHEET_H}
        className="w-full h-auto block"
      />
    </div>
  );
};
