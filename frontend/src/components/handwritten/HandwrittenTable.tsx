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
      {/* Table Title with Hand Underline */}
      <div className="mb-2.5">
        <div className="inline-block">
          <h4
            className="text-lg sm:text-xl font-bold text-[#172554] tracking-wide"
            style={getHandwritingStyle(`${seed}_tbl_title`, 'heading')}
          >
            {table.title || 'Comparison / Analysis Table'}
          </h4>
          <HandUnderline seed={`${seed}_tbl_u`} strokeWidth={1.4} strokeColor="#1e3a8a" />
        </div>
      </div>

      {/* Clean Structured Table with Notebook Ruling */}
      <div className="overflow-x-auto my-2 border border-blue-900/20 rounded-lg shadow-xs bg-white">
        <table className="w-full border-collapse font-hand text-left table-auto">
          <thead>
            <tr className="bg-blue-50/70 border-b-2 border-blue-900/30">
              {table.headers.map((header, hidx) => (
                <th
                  key={hidx}
                  className="py-2.5 px-3.5 text-base sm:text-lg font-bold text-[#172554] border-r border-blue-900/15 last:border-r-0 align-top"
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
                        ? 'font-bold text-[#172554] bg-blue-50/30 border-r border-blue-900/20'
                        : 'text-[#1e3a8a] border-r border-blue-900/10 last:border-r-0'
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
        <div className="mt-2 text-sm sm:text-base text-[#1e3a8a] bg-blue-50/40 p-2 rounded border-l-2 border-blue-600">
          <span className="font-bold text-[#172554]">Summary Note: </span>
          <span>{table.conclusion}</span>
        </div>
      )}
    </div>
  );
};
