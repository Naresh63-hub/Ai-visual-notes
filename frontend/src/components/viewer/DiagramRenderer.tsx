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

  // 1. Stacked Layer Architecture (e.g. DBMS 3-Level, OSI layers)
  if (type.includes('layer')) {
    const boxW = 360;
    const boxH = 52;
    const gap = 26;
    const width = 560;
    const height = nodes.length * boxH + (nodes.length - 1) * gap + 40;
    const startX = (width - boxW) / 2;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" className="w-full max-w-[560px] h-auto">
        <defs>
          <marker id="dyn-arrow-layer" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L7,3 z" fill="#1e3a8a" />
          </marker>
        </defs>
        {nodes.map((node, i) => {
          const y = 20 + i * (boxH + gap);
          const color = NODE_COLORS[i % NODE_COLORS.length];
          return (
            <g key={node.id || i}>
              <rect
                x={startX}
                y={y}
                width={boxW}
                height={boxH}
                rx="8"
                fill={color.fill}
                stroke={color.stroke}
                strokeWidth="2"
              />
              <text
                x={width / 2}
                y={node.sublabel ? y + 22 : y + 31}
                textAnchor="middle"
                fontFamily="'Patrick Hand', cursive, sans-serif"
                fontSize="16"
                fontWeight="bold"
                fill={color.title}
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={width / 2}
                  y={y + 40}
                  textAnchor="middle"
                  fontFamily="'Patrick Hand', cursive, sans-serif"
                  fontSize="12.5"
                  fill={color.sub}
                >
                  {node.sublabel}
                </text>
              )}
              {i < nodes.length - 1 && (
                <line
                  x1={width / 2}
                  y1={y + boxH + 2}
                  x2={width / 2}
                  y2={y + boxH + gap - 4}
                  stroke="#1e3a8a"
                  strokeWidth="1.8"
                  markerEnd="url(#dyn-arrow-layer)"
                />
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // 2. Hierarchy / Classification Tree (Root + 2-5 child branches)
  if (type.includes('hierarchy') || type.includes('tree')) {
    const root = nodes[0];
    const children = nodes.slice(1);
    const width = 660;
    const rootW = 240;
    const rootH = 48;
    const childCount = Math.max(1, children.length);
    const childW = Math.min(180, Math.floor((width - 40 - (childCount - 1) * 16) / childCount));
    const childH = 74;
    const height = 210;
    const rootX = (width - rootW) / 2;
    const rootY = 16;
    const totalChildrenWidth = childCount * childW + (childCount - 1) * 16;
    const childrenStartX = (width - totalChildrenWidth) / 2;
    const childrenY = 114;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
        <defs>
          <marker id="dyn-arrow-tree" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="#1e3a8a" />
          </marker>
        </defs>
        {/* Root Node */}
        <rect x={rootX} y={rootY} width={rootW} height={rootH} rx="8" fill="#eff6ff" stroke="#1e3a8a" strokeWidth="2.2" />
        <text
          x={width / 2}
          y={root.sublabel ? rootY + 21 : rootY + 30}
          textAnchor="middle"
          fontFamily="'Patrick Hand', cursive, sans-serif"
          fontSize="16"
          fontWeight="bold"
          fill="#1e3a8a"
        >
          {root.label}
        </text>
        {root.sublabel && (
          <text x={width / 2} y={rootY + 38} textAnchor="middle" fontFamily="'Patrick Hand', cursive, sans-serif" fontSize="12" fill="#475569">
            {root.sublabel}
          </text>
        )}

        {/* Trunk line */}
        {children.length > 0 && (
          <line x1={width / 2} y1={rootY + rootH} x2={width / 2} y2={88} stroke="#1e3a8a" strokeWidth="1.8" />
        )}

        {/* Branch rail */}
        {children.length > 1 && (
          <line
            x1={childrenStartX + childW / 2}
            y1={88}
            x2={childrenStartX + totalChildrenWidth - childW / 2}
            y2={88}
            stroke="#1e3a8a"
            strokeWidth="1.8"
          />
        )}

        {/* Child Nodes */}
        {children.map((child, idx) => {
          const cx = childrenStartX + idx * (childW + 16);
          const centerX = cx + childW / 2;
          const color = NODE_COLORS[(idx + 1) % NODE_COLORS.length];
          const labelLines = wrapLabel(child.label, 20);
          const subLines = wrapLabel(child.sublabel || '', 22);

          return (
            <g key={child.id || idx}>
              <line
                x1={centerX}
                y1={88}
                x2={centerX}
                y2={childrenY - 4}
                stroke="#1e3a8a"
                strokeWidth="1.8"
                markerEnd="url(#dyn-arrow-tree)"
              />
              <rect x={cx} y={childrenY} width={childW} height={childH} rx="8" fill={color.fill} stroke={color.stroke} strokeWidth="1.8" />
              {labelLines.map((line, li) => (
                <text
                  key={li}
                  x={centerX}
                  y={childrenY + 22 + li * 16}
                  textAnchor="middle"
                  fontFamily="'Patrick Hand', cursive, sans-serif"
                  fontSize="14.5"
                  fontWeight="bold"
                  fill={color.title}
                >
                  {line}
                </text>
              ))}
              {subLines.map((line, si) => (
                <text
                  key={si}
                  x={centerX}
                  y={childrenY + 24 + labelLines.length * 16 + si * 13}
                  textAnchor="middle"
                  fontFamily="'Patrick Hand', cursive, sans-serif"
                  fontSize="11.5"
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

  // 3. Default Horizontal / Wrapped Flowchart & Cycle & Concept Map
  const perRow = nodes.length <= 3 ? nodes.length : Math.min(3, Math.ceil(nodes.length / 2));
  const boxW = 180;
  const boxH = 66;
  const hGap = 44;
  const vGap = 46;
  const rows = Math.ceil(nodes.length / perRow);
  const width = perRow * boxW + (perRow - 1) * hGap + 40;
  const height = rows * boxH + (rows - 1) * vGap + 40;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      <defs>
        <marker id="dyn-arrow-flow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L7,3 z" fill="#1e3a8a" />
        </marker>
      </defs>

      {nodes.map((node: DiagramNode, idx: number) => {
        const row = Math.floor(idx / perRow);
        const col = idx % perRow;
        const x = 20 + col * (boxW + hGap);
        const y = 20 + row * (boxH + vGap);
        const color = NODE_COLORS[idx % NODE_COLORS.length];
        const labelLines = wrapLabel(node.label, 20);
        const subLines = wrapLabel(node.sublabel || '', 24);
        const matchingEdge = edges.find((e) => e.from === node.id);

        return (
          <g key={node.id || idx}>
            <rect
              x={x}
              y={y}
              width={boxW}
              height={boxH}
              rx={node.role === 'start' || node.role === 'end' ? '28' : '8'}
              fill={color.fill}
              stroke={color.stroke}
              strokeWidth="2"
            />
            {labelLines.map((line, li) => (
              <text
                key={li}
                x={x + boxW / 2}
                y={y + 23 + li * 16}
                textAnchor="middle"
                fontFamily="'Patrick Hand', cursive, sans-serif"
                fontSize="14.5"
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
                y={y + 25 + labelLines.length * 16 + si * 13}
                textAnchor="middle"
                fontFamily="'Patrick Hand', cursive, sans-serif"
                fontSize="11.5"
                fill={color.sub}
              >
                {line}
              </text>
            ))}

            {/* Connector arrow to next node in same row */}
            {idx < nodes.length - 1 && col < perRow - 1 && (
              <g>
                <line
                  x1={x + boxW + 2}
                  y1={y + boxH / 2}
                  x2={x + boxW + hGap - 5}
                  y2={y + boxH / 2}
                  stroke="#1e3a8a"
                  strokeWidth="1.8"
                  markerEnd="url(#dyn-arrow-flow)"
                />
                {matchingEdge?.label && (
                  <text
                    x={x + boxW + hGap / 2}
                    y={y + boxH / 2 - 6}
                    textAnchor="middle"
                    fontFamily="'Patrick Hand', cursive, sans-serif"
                    fontSize="10.5"
                    fill="#475569"
                  >
                    {matchingEdge.label.slice(0, 10)}
                  </text>
                )}
              </g>
            )}

            {/* Connector down to next row */}
            {idx < nodes.length - 1 && col === perRow - 1 && (
              <path
                d={`M ${x + boxW / 2} ${y + boxH + 2} L ${x + boxW / 2} ${y + boxH + vGap / 2} L ${20 + boxW / 2} ${y + boxH + vGap / 2} L ${20 + boxW / 2} ${y + boxH + vGap - 5}`}
                fill="none"
                stroke="#1e3a8a"
                strokeWidth="1.6"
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
    <div className="w-full my-4">
      {diagram.title && (
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-current ink-blue text-xs font-bold shrink-0">
            ◈
          </span>
          <div className="inline-block">
            <h4
              className="font-hand font-bold text-lg sm:text-xl ink-blue tracking-wide"
              style={getHandwritingStyle(titleSeed, 'heading')}
            >
              {diagram.title}
            </h4>
            <HandUnderline seed={`${titleSeed}_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-blue" />
          </div>
        </div>
      )}

      {hasRawSvg ? (
        <div
          className="w-full overflow-x-auto my-2 flex justify-center items-center bg-white/95 rounded-xl border border-slate-200/80 p-2 shadow-2xs"
          dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
        />
      ) : (
        <div className="w-full overflow-x-auto my-2 flex justify-center items-center bg-white/95 rounded-xl border border-slate-200/80 p-3 shadow-2xs">
          <DynamicSvgDiagram diagram={diagram} />
        </div>
      )}

      {diagram.caption && (
        <p
          className="font-hand text-sm sm:text-base ink-muted mt-1.5 text-center italic px-4"
          style={getHandwritingStyle(`${titleSeed}_caption`, 'subtle')}
        >
          ↳ {diagram.caption}
        </p>
      )}
    </div>
  );
};
