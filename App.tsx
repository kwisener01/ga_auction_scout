import React, { useState } from 'react';
import { CountySelector } from './components/CountySelector';
import { ResourceLinks } from './components/ResourceLinks';
import { LiveAuctionScanner } from './components/LiveAuctionScanner';
import { CountyData } from './types';

const App: React.FC = () => {
  const [selectedCounty, setSelectedCounty] = useState<CountyData | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Hero Header */}
      <div className="bg-slate-900 pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-900/50">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-white sm:text-5xl tracking-tight mb-4">
            Georgia Auction Scout
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Find foreclosure and tax deed auctions reliably across all 159 Georgia counties using real-time AI search grounding.
          </p>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
        {/* Search Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 mb-12">
          <CountySelector 
            selectedCounty={selectedCounty} 
            onSelect={setSelectedCounty} 
          />

          {!selectedCounty ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
              <svg className="mx-auto h-12 w-12 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <h3 className="text-lg font-medium text-slate-900">Select a County to Begin</h3>
              <p className="mt-1 text-slate-500">Choose from 159 Georgia counties to view localized auction resources.</p>
            </div>
          ) : (
            <div className="animate-fade-in">
              <div className="flex items-center mb-8 pb-4 border-b border-slate-100">
                 <h2 className="text-2xl font-bold text-slate-900">Resources for {selectedCounty.name} County</h2>
              </div>
              
              {/* 1. Static Reliable Links (Algorithmic) */}
              <div className="mb-10">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  Official Data Sources
                </h3>
                <ResourceLinks county={selectedCounty} />
              </div>

              {/* 2. Dynamic AI Search */}
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  Live Web Intelligence
                </h3>
                <LiveAuctionScanner county={selectedCounty} />
              </div>
            </div>
          )}
        </div>
        
        <footer className="text-center text-slate-500 text-sm pb-12">
          <p>© {new Date().getFullYear()} Georgia Auction Scout. Not affiliated with any government entity.</p>
          <p className="mt-2">Data provided for informational purposes only. Verify all auction details with the respective county Sheriff or Tax Commissioner.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
