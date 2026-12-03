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
    <div className="my-3.5 w-full">
      {/* Clean Hand-Underlined Table Title */}
      <div className="mb-1.5 inline-block">
        <h4
          className="text-lg sm:text-[19px] font-bold ink-crimson"
          style={getHandwritingStyle(`${seed}_tbl_title`, 'heading')}
        >
          {table.title || 'Comparison'}
        </h4>
        <HandUnderline seed={`${seed}_tbl_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-crimson" />
      </div>

      {/* Neat Notebook Table */}
      <div className="overflow-x-auto my-1.5 border border-slate-300/80 rounded-lg bg-white/75">
        <table className="w-full border-collapse font-hand text-left table-auto">
          <thead>
            <tr className="border-b-2 border-blue-900/40 bg-slate-50/70">
              {table.headers.map((header, hidx) => (
                <th
                  key={hidx}
                  className={`py-2 px-3 text-[14px] sm:text-[15px] font-bold border-r border-slate-300/60 last:border-r-0 align-top ${
                    hidx === 0 ? 'ink-crimson' : 'ink-blue'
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
                className="border-b border-dashed border-slate-300/70 last:border-b-0"
              >
                {row.map((cell, cidx) => (
                  <td
                    key={cidx}
                    className={`py-1.5 px-3 text-[13.5px] sm:text-[14.5px] align-top leading-snug ${
                      cidx === 0
                        ? 'font-semibold ink-blue border-r border-slate-300/60'
                        : 'ink-body border-r border-slate-200/70 last:border-r-0'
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

      {table.conclusion && (
        <p className="mt-1 text-xs sm:text-sm ink-muted pl-1">
          <span className="font-semibold ink-blue">Note: </span>
          {table.conclusion}
        </p>
      )}
    </div>
  );
};
