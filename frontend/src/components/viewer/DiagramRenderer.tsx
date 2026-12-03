import React from 'react';
import DOMPurify from 'dompurify';
import { DiagramData, DiagramNode, NoteStyle } from '../../types';
import { HandUnderline } from '../handwritten/HandUnderline';
import { getHandwritingStyle } from '../../utils/handwritingVariation';

interface DiagramRendererProps {
  diagram: DiagramData | undefined;
  style: NoteStyle;
}

const NODE_COLORS = [
  { fill: '#eff6ff', stroke: '#1d4ed8', title: '#1e3a8a', sub: '#334155' },
  { fill: '#fff1f2', stroke: '#be123c', title: '#9f1239', sub: '#334155' },
  { fill: '#ecfdf5', stroke: '#047857', title: '#065f46', sub: '#334155' },
  { fill: '#f5f3ff', stroke: '#6d28d9', title: '#5b21b6', sub: '#334155' },
];

const wrapLabel = (text: string, maxChars: number): string[] => {
  if (!text) return [];
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w.length > maxChars ? w.slice(0, maxChars - 1) + '…' : w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
};

const DynamicSvgDiagram: React.FC<{ diagram: DiagramData }> = ({ diagram }) => {
  const nodes = (diagram.nodes || []).slice(0, 6);
  const edges = diagram.edges || [];
  if (nodes.length === 0) return null;

  const type = (diagram.type || 'concept-map').toLowerCase();

  // 1. Compact Stacked Layer Architecture (fits cleanly inside 1 A4 page)
  if (type.includes('layer')) {
    const boxW = 320;
    const boxH = 40;
    const gap = 16;
    const width = 460;
    const height = nodes.length * boxH + (nodes.length - 1) * gap + 24;
    const startX = (width - boxW) / 2;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" className="w-full max-w-[440px] h-auto">
        <defs>
          <marker id="dyn-arrow-layer" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="#1e3a8a" />
          </marker>
        </defs>
        {nodes.map((node, i) => {
          const y = 12 + i * (boxH + gap);
          const color = NODE_COLORS[i % NODE_COLORS.length];
          return (
            <g key={node.id || i}>
              <rect
                x={startX}
                y={y}
                width={boxW}
                height={boxH}
                rx="6"
                fill={color.fill}
                stroke={color.stroke}
                strokeWidth="1.6"
              />
              <text
                x={width / 2}
                y={node.sublabel ? y + 17 : y + 25}
                textAnchor="middle"
                fontFamily="'Mali', 'Kalam', sans-serif"
                fontSize="13.5"
                fontWeight="bold"
                fill={color.title}
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={width / 2}
                  y={y + 32}
                  textAnchor="middle"
                  fontFamily="'Mali', 'Kalam', sans-serif"
                  fontSize="11"
                  fill={color.sub}
                >
                  {node.sublabel}
                </text>
              )}
              {i < nodes.length - 1 && (
                <line
                  x1={width / 2}
                  y1={y + boxH + 1}
                  x2={width / 2}
                  y2={y + boxH + gap - 3}
                  stroke="#1e3a8a"
                  strokeWidth="1.5"
                  markerEnd="url(#dyn-arrow-layer)"
                />
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // 2. Hierarchy / Classification Tree
  if (type.includes('hierarchy') || type.includes('tree')) {
    const root = nodes[0];
    const children = nodes.slice(1);
    const width = 620;
    const rootW = 220;
    const rootH = 42;
    const childCount = Math.max(1, children.length);
    const childW = Math.min(170, Math.floor((width - 36 - (childCount - 1) * 14) / childCount));
    const childH = 62;
    const height = 175;
    const rootX = (width - rootW) / 2;
    const rootY = 12;
    const totalChildrenWidth = childCount * childW + (childCount - 1) * 14;
    const childrenStartX = (width - totalChildrenWidth) / 2;
    const childrenY = 96;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" className="w-full max-w-[580px] h-auto">
        <defs>
          <marker id="dyn-arrow-tree" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="#1e3a8a" />
          </marker>
        </defs>
        <rect x={rootX} y={rootY} width={rootW} height={rootH} rx="6" fill="#eff6ff" stroke="#1e3a8a" strokeWidth="1.8" />
        <text
          x={width / 2}
          y={root.sublabel ? rootY + 18 : rootY + 26}
          textAnchor="middle"
          fontFamily="'Mali', 'Kalam', sans-serif"
          fontSize="14"
          fontWeight="bold"
          fill="#1e3a8a"
        >
          {root.label}
        </text>
        {root.sublabel && (
          <text x={width / 2} y={rootY + 33} textAnchor="middle" fontFamily="'Mali', 'Kalam', sans-serif" fontSize="11" fill="#475569">
            {root.sublabel}
          </text>
        )}

        {children.length > 0 && (
          <line x1={width / 2} y1={rootY + rootH} x2={width / 2} y2={74} stroke="#1e3a8a" strokeWidth="1.6" />
        )}

        {children.length > 1 && (
          <line
            x1={childrenStartX + childW / 2}
            y1={74}
            x2={childrenStartX + totalChildrenWidth - childW / 2}
            y2={74}
            stroke="#1e3a8a"
            strokeWidth="1.6"
          />
        )}

        {children.map((child, idx) => {
          const cx = childrenStartX + idx * (childW + 14);
          const centerX = cx + childW / 2;
          const color = NODE_COLORS[(idx + 1) % NODE_COLORS.length];
          const labelLines = wrapLabel(child.label, 19);
          const subLines = wrapLabel(child.sublabel || '', 21);

          return (
            <g key={child.id || idx}>
              <line
                x1={centerX}
                y1={74}
                x2={centerX}
                y2={childrenY - 3}
                stroke="#1e3a8a"
                strokeWidth="1.5"
                markerEnd="url(#dyn-arrow-tree)"
              />
              <rect x={cx} y={childrenY} width={childW} height={childH} rx="6" fill={color.fill} stroke={color.stroke} strokeWidth="1.6" />
              {labelLines.map((line, li) => (
                <text
                  key={li}
                  x={centerX}
                  y={childrenY + 19 + li * 15}
                  textAnchor="middle"
                  fontFamily="'Mali', 'Kalam', sans-serif"
                  fontSize="13"
                  fontWeight="bold"
                  fill={color.title}
                >
                  {line}
                </text>
              ))}
              {subLines.slice(0, 1).map((line, si) => (
                <text
                  key={si}
                  x={centerX}
                  y={childrenY + 21 + labelLines.length * 15 + si * 12}
                  textAnchor="middle"
                  fontFamily="'Mali', 'Kalam', sans-serif"
                  fontSize="10.5"
                  fill={color.sub}
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    );
  }

  // 3. Compact Horizontal / Wrapped Flowchart & Concept Map
  const perRow = nodes.length <= 3 ? nodes.length : Math.min(3, Math.ceil(nodes.length / 2));
  const boxW = 165;
  const boxH = 54;
  const hGap = 36;
  const vGap = 34;
  const rows = Math.ceil(nodes.length / perRow);
  const width = perRow * boxW + (perRow - 1) * hGap + 32;
  const height = rows * boxH + (rows - 1) * vGap + 28;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" className="w-full max-w-[580px] h-auto">
      <defs>
        <marker id="dyn-arrow-flow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L6,3 z" fill="#1e3a8a" />
        </marker>
      </defs>

      {nodes.map((node: DiagramNode, idx: number) => {
        const row = Math.floor(idx / perRow);
        const col = idx % perRow;
        const x = 16 + col * (boxW + hGap);
        const y = 14 + row * (boxH + vGap);
        const color = NODE_COLORS[idx % NODE_COLORS.length];
        const labelLines = wrapLabel(node.label, 19);
        const subLines = wrapLabel(node.sublabel || '', 22);
        const matchingEdge = edges.find((e) => e.from === node.id);

        return (
          <g key={node.id || idx}>
            <rect
              x={x}
              y={y}
              width={boxW}
              height={boxH}
              rx={node.role === 'start' || node.role === 'end' ? '22' : '6'}
              fill={color.fill}
              stroke={color.stroke}
              strokeWidth="1.6"
            />
            {labelLines.map((line, li) => (
              <text
                key={li}
                x={x + boxW / 2}
                y={y + 20 + li * 14}
                textAnchor="middle"
                fontFamily="'Mali', 'Kalam', sans-serif"
                fontSize="13"
                fontWeight="bold"
                fill={color.title}
              >
                {line}
              </text>
            ))}
            {subLines.slice(0, 1).map((line, si) => (
              <text
                key={si}
                x={x + boxW / 2}
                y={y + 21 + labelLines.length * 14 + si * 11}
                textAnchor="middle"
                fontFamily="'Mali', 'Kalam', sans-serif"
                fontSize="10.5"
                fill={color.sub}
              >
                {line}
              </text>
            ))}

            {idx < nodes.length - 1 && col < perRow - 1 && (
              <g>
                <line
                  x1={x + boxW + 2}
                  y1={y + boxH / 2}
                  x2={x + boxW + hGap - 4}
                  y2={y + boxH / 2}
                  stroke="#1e3a8a"
                  strokeWidth="1.5"
                  markerEnd="url(#dyn-arrow-flow)"
                />
                {matchingEdge?.label && (
                  <text
                    x={x + boxW + hGap / 2}
                    y={y + boxH / 2 - 5}
                    textAnchor="middle"
                    fontFamily="'Mali', 'Kalam', sans-serif"
                    fontSize="10"
                    fill="#475569"
                  >
                    {matchingEdge.label.slice(0, 10)}
                  </text>
                )}
              </g>
            )}

            {idx < nodes.length - 1 && col === perRow - 1 && (
              <path
                d={`M ${x + boxW / 2} ${y + boxH + 2} L ${x + boxW / 2} ${y + boxH + vGap / 2} L ${16 + boxW / 2} ${y + boxH + vGap / 2} L ${16 + boxW / 2} ${y + boxH + vGap - 4}`}
                fill="none"
                stroke="#1e3a8a"
                strokeWidth="1.4"
                strokeDasharray="4 2"
                markerEnd="url(#dyn-arrow-flow)"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({ diagram }) => {
  if (!diagram) return null;

  const titleSeed = `diag_${diagram.title || 'diagram'}`;
  const hasDynamicSpec = diagram.nodes && diagram.nodes.length >= 2;
  const hasRawSvg = Boolean(diagram.rawSvg && diagram.rawSvg.trim().length > 0);

  if (!hasRawSvg && !hasDynamicSpec) return null;

  const sanitizedSvg = hasRawSvg
    ? DOMPurify.sanitize(diagram.rawSvg!, {
        USE_PROFILES: { svg: true, svgFilters: true },
      })
    : '';

  return (
    <div className="w-full my-3">
      {diagram.title && (
        <div className="mb-1.5 inline-block">
          <h4
            className="font-hand font-bold text-lg sm:text-[19px] ink-blue"
            style={getHandwritingStyle(titleSeed, 'heading')}
          >
            {diagram.title}
          </h4>
          <HandUnderline seed={`${titleSeed}_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-blue" />
        </div>
      )}

      {hasRawSvg ? (
        <div
          className="w-full overflow-x-auto my-1.5 flex justify-center items-center bg-white/90 rounded-lg border border-slate-200/80 p-2"
          dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
        />
      ) : (
        <div className="w-full overflow-x-auto my-1.5 flex justify-center items-center bg-white/90 rounded-lg border border-slate-200/80 p-2">
          <DynamicSvgDiagram diagram={diagram} />
        </div>
      )}

      {diagram.caption && (
        <p className="font-hand text-xs sm:text-sm ink-muted mt-1 text-center italic px-4">
          {diagram.caption}
        </p>
      )}
    </div>
  );
};
