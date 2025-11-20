import React, { useState, useMemo } from 'react';
import { GA_COUNTIES } from '../constants';
import { CountyData } from '../types';

interface CountySelectorProps {
  selectedCounty: CountyData | null;
  onSelect: (county: CountyData) => void;
}

export const CountySelector: React.FC<CountySelectorProps> = ({ selectedCounty, onSelect }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const filteredCounties = useMemo(() => {
    if (!query) return GA_COUNTIES;
    return GA_COUNTIES.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
  }, [query]);

  return (
    <div className="relative w-full max-w-md mx-auto mb-8 z-50">
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Select Target County
      </label>
      <div className="relative">
        <input
          type="text"
          className="w-full px-4 py-3 pl-10 text-slate-900 bg-white border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          placeholder="Search for a county (e.g. Fulton)..."
          value={selectedCounty ? selectedCounty.name : query}
          onChange={(e) => {
            setQuery(e.target.value);
            onSelect(null as any); // Clear selection on edit
            setIsOpen(true);
          }}
          onFocus={() => {
            setQuery(''); // Clear query on focus to show all/reset
            setIsOpen(true);
          }}
        />
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {isOpen && filteredCounties.length > 0 && (
        <ul className="absolute w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto z-50">
          {filteredCounties.map((county) => (
            <li
              key={county.slug}
              className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-slate-700 transition-colors"
              onClick={() => {
                onSelect(county);
                setQuery(county.name);
                setIsOpen(false);
              }}
            >
              <span className="font-semibold">{county.name}</span> County
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
