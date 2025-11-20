import React, { useState, useEffect, useCallback } from 'react';
import { 
  searchAuctionCom, 
  searchForeclosureCom, 
  searchGovTaxSales, 
  searchGeneralAuctions,
  findAuctionLocation 
} from '../services/geminiService';
import { CountyData, AuctionSearchResult } from '../types';

interface ResultCardProps {
  result: AuctionSearchResult;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const isMap = result.type === 'location';
  const iconColor = 
    result.type === 'platform' ? 'text-blue-600' : 
    result.type === 'gov' ? 'text-emerald-600' : 
    result.type === 'location' ? 'text-red-600' : 'text-slate-600';

  const bgColor =
    result.type === 'platform' ? 'bg-blue-50 border-blue-100' :
    result.type === 'gov' ? 'bg-emerald-50 border-emerald-100' :
    result.type === 'location' ? 'bg-red-50 border-red-100' : 'bg-white border-slate-200';

  return (
    <div className={`rounded-xl border p-5 shadow-sm ${bgColor} transition-all hover:shadow-md`}>
      <div className="flex items-center mb-3">
        <h3 className={`font-bold text-base ${iconColor} uppercase tracking-wide flex items-center`}>
          {isMap && (
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
          {!isMap && result.sourceName}
        </h3>
      </div>

      <div className="prose prose-sm prose-slate mb-4 text-slate-700">
        <p>{result.text}</p>
      </div>

      {result.sources && result.sources.length > 0 && (
        <div className="mt-4 pt-3 border-t border-black/5">
          <p className="text-xs font-semibold text-slate-500 mb-2 uppercase">
            {isMap ? 'Identified Location' : 'Direct Links'}
          </p>
          <ul className="space-y-2">
            {result.sources.map((source, idx) => {
              // Handle Google Maps Grounding Chunks
              if (source.maps) {
                return (
                   <li key={idx}>
                    <a 
                      href={source.maps.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center text-sm text-slate-800 hover:text-red-600 font-medium group"
                    >
                       <span className="truncate">{source.maps.title}</span>
                       <svg className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </li>
                );
              }
              // Handle Google Search Grounding Chunks
              if (source.web) {
                return (
                  <li key={idx}>
                    <a 
                      href={source.web.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center text-sm text-blue-600 hover:underline truncate"
                    >
                      <svg className="w-3 h-3 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                      <span className="truncate">{source.web.title}</span>
                    </a>
                  </li>
                );
              }
              return null;
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

interface LiveAuctionScannerProps {
  county: CountyData;
}

export const LiveAuctionScanner: React.FC<LiveAuctionScannerProps> = ({ county }) => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AuctionSearchResult[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // Webhook State
  const [showWebhook, setShowWebhook] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [sendingWebhook, setSendingWebhook] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const runAllScrapers = useCallback(async () => {
    setLoading(true);
    setResults([]);
    
    // Define our scraping tasks
    const tasks = [
      findAuctionLocation(county.name),
      searchGovTaxSales(county.name),
      searchAuctionCom(county.name),
      searchForeclosureCom(county.name),
      searchGeneralAuctions(county.name),
    ];

    try {
      // Run all in parallel for speed
      const data = await Promise.all(tasks);
      setResults(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Batch scraping failed", err);
    } finally {
      setLoading(false);
    }
  }, [county.name]);

  useEffect(() => {
    runAllScrapers();
  }, [runAllScrapers]);

  const handleSendToWebhook = async () => {
    if (!webhookUrl) return;
    
    setSendingWebhook(true);
    setWebhookStatus('idle');
    
    try {
      const payload = {
        county: county,
        scannedAt: new Date().toISOString(),
        results: results
      };

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setWebhookStatus('success');
        setTimeout(() => setWebhookStatus('idle'), 3000);
      } else {
        setWebhookStatus('error');
      }
    } catch (error) {
      console.error('Webhook error:', error);
      setWebhookStatus('error');
    } finally {
      setSendingWebhook(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xl">
      <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center">
            <span className="bg-purple-100 text-purple-600 p-2 rounded-lg mr-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </span>
            Live Market Scanner
          </h2>
          {lastUpdated && !loading && (
            <p className="text-xs text-slate-500 mt-1 ml-12">
              Last scanned: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-3">
           <button 
            onClick={() => setShowWebhook(!showWebhook)}
            className="text-slate-500 hover:text-blue-600 text-sm font-medium px-3 py-2 transition-colors flex items-center"
          >
            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            {showWebhook ? 'Hide Webhook' : 'Connect Webhook'}
          </button>

          <button 
            onClick={runAllScrapers} 
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center ${
              loading 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Scanning...
              </>
            ) : (
              'Scan All Sources'
            )}
          </button>
        </div>
      </div>

      {/* Webhook Configuration Panel */}
      {showWebhook && (
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-4 animate-in slide-in-from-top-2 duration-300">
          <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Webhook URL (POST)</label>
              <input 
                type="url" 
                placeholder="https://hooks.zapier.com/hooks/catch/..."
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <button
              onClick={handleSendToWebhook}
              disabled={sendingWebhook || !webhookUrl || results.length === 0}
              className={`w-full sm:w-auto px-4 py-2 rounded-md text-sm font-semibold text-white shadow-sm flex justify-center items-center min-w-[100px] ${
                sendingWebhook 
                  ? 'bg-slate-400' 
                  : results.length === 0 
                    ? 'bg-slate-300 cursor-not-allowed'
                    : 'bg-slate-800 hover:bg-slate-900'
              }`}
            >
              {sendingWebhook ? 'Sending...' : 'Send Data'}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Sends current result set as JSON payload.
            </p>
            {webhookStatus === 'success' && (
              <span className="text-xs font-bold text-green-600 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                Payload Sent Successfully!
              </span>
            )}
            {webhookStatus === 'error' && (
              <span className="text-xs font-bold text-red-600 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Failed to Send
              </span>
            )}
          </div>
        </div>
      )}

      <div className="p-6 bg-slate-50/50">
        {loading && results.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 bg-slate-200 rounded-xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {/* Location Card (Always First if available) */}
            {results.filter(r => r.type === 'location').map((r, i) => (
              <div key={`loc-${i}`} className="md:col-span-2">
                <ResultCard result={r} />
              </div>
            ))}
            
            {/* Other Cards */}
            {results.filter(r => r.type !== 'location').map((result, idx) => (
              <ResultCard key={idx} result={result} />
            ))}
            
            {results.length === 0 && !loading && (
              <div className="col-span-full text-center py-12 text-slate-500">
                Press "Scan All Sources" to retrieve the latest data.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};