import React from 'react';
import { ComparisonTable } from '../../types';
import { HandUnderline } from './HandUnderline';
import { getHandwritingStyle } from '../../utils/handwritingVariation';

interface HandwrittenTableProps {
  table: ComparisonTable;
  seed: string | number;
}

export const HandwrittenTable: React.FC<HandwrittenTableProps> = ({ table, seed }) => {
  if (!table || !table.headers || table.headers.length === 0) return null;

  return (
    <div className="my-5 w-full">
      {/* Table Title with Crimson/Blue Multi-Ink Contrast */}
      <div className="mb-2.5 flex items-center gap-2">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-current ink-crimson text-xs font-bold shrink-0">
          ⇄
        </span>
        <div className="inline-block">
          <h4
            className="text-lg sm:text-xl font-bold ink-crimson tracking-wide"
            style={getHandwritingStyle(`${seed}_tbl_title`, 'heading')}
          >
            {table.title || 'Comparison / Analysis Table'}
          </h4>
          <HandUnderline seed={`${seed}_tbl_u`} strokeWidth={1.4} strokeColor="currentColor" className="ink-crimson" />
        </div>
      </div>

      {/* Clean Structured Multi-Ink Table */}
      <div className="overflow-x-auto my-2 border-2 border-blue-900/25 rounded-xl shadow-xs bg-white/95">
        <table className="w-full border-collapse font-hand text-left table-auto">
          <thead>
            <tr className="bg-blue-50/80 border-b-2 border-blue-900/30">
              {table.headers.map((header, hidx) => (
                <th
                  key={hidx}
                  className={`py-2.5 px-3.5 text-base sm:text-lg font-bold border-r border-blue-900/15 last:border-r-0 align-top ${
                    hidx === 0 ? 'text-[#9f1239]' : 'text-[#1e3a8a]'
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, ridx) => (
              <tr
                key={ridx}
                className="border-b border-dashed border-blue-900/20 hover:bg-blue-50/20 transition-colors"
              >
                {row.map((cell, cidx) => (
                  <td
                    key={cidx}
                    className={`py-2 px-3.5 text-base sm:text-lg align-top ${
                      cidx === 0
                        ? 'font-bold text-[#1d4ed8] bg-blue-50/35 border-r border-blue-900/20'
                        : 'text-[#1e293b] border-r border-blue-900/10 last:border-r-0'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Table Conclusion / Note */}
      {table.conclusion && (
        <div className="mt-2 text-sm sm:text-base ink-body bg-emerald-50/60 p-2.5 rounded-lg border-l-4 border-emerald-600">
          <span className="font-bold text-[#047857]">↳ Key Takeaway: </span>
          <span className="text-[#1e293b]">{table.conclusion}</span>
        </div>
      )}
    </div>
  );
};
