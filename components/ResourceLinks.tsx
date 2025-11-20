import React from 'react';
import { CountyData } from '../types';

interface ResourceLinksProps {
  county: CountyData;
}

export const ResourceLinks: React.FC<ResourceLinksProps> = ({ county }) => {
  // Logic ported from original Python script
  const generatePublicNoticeUrl = (name: string) => {
    const query = `Sheriff Sale ${name} County`;
    return `https://www.georgiapublicnotice.com/search?q=${encodeURIComponent(query)}`;
  };

  const generateHudLink = (name: string) => {
    return `https://www.hudhomestore.gov/Home/Index.aspx?state=GA&county=${encodeURIComponent(name)}`;
  };

  const generateTaxLink = (name: string) => {
    const query = `${name} County Georgia Tax Commissioner Tax Sale List`;
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  };

  const resources = [
    {
      title: "Georgia Public Notice",
      description: "The official 'Legal Organ' aggregator for all 159 counties. Most accurate for Sheriff Sales.",
      url: generatePublicNoticeUrl(county.name),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      title: "HUD Homestore",
      description: "Federal foreclosures (FHA). Direct link to HUD listings for this specific county.",
      url: generateHudLink(county.name),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      color: "bg-emerald-100 text-emerald-600"
    },
    {
      title: "Tax Commissioner",
      description: "Google Search for the official Tax Sale list. Varies by county (Gov site or 3rd party).",
      url: generateTaxLink(county.name),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "bg-amber-100 text-amber-600"
    }
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-10">
      {resources.map((res) => (
        <a
          key={res.title}
          href={res.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block p-6 bg-white border border-slate-200 rounded-xl hover:shadow-lg transition-all duration-300 hover:border-blue-300"
        >
          <div className={`w-12 h-12 ${res.color} rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
            {res.icon}
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 flex items-center">
            {res.title}
            <svg className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {res.description}
          </p>
        </a>
      ))}
    </div>
  );
};
