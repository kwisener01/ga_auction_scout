import { GoogleGenAI } from "@google/genai";
import { AuctionSearchResult } from "../types";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to parse response
const parseResponse = (response: any, sourceName: string, type: AuctionSearchResult['type']): AuctionSearchResult => {
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const text = response.text || "No specific details found, but check the linked sources.";
  return { sourceName, text, sources, type };
};

/**
 * Standardized Search Function for specific platforms
 */
const searchPlatform = async (county: string, platformName: string, domain: string): Promise<AuctionSearchResult> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Search for active property listings, foreclosure auctions, or bank-owned homes in ${county} County, Georgia specifically on ${domain}. 
      Summarize the number of listings found, any upcoming auction dates mentioned, and provide direct links to the search results on ${domain}.`,
      config: { tools: [{ googleSearch: {} }] },
    });
    return parseResponse(response, platformName, 'platform');
  } catch (error) {
    console.error(`Error searching ${platformName}:`, error);
    return { sourceName: platformName, text: "Failed to retrieve data.", sources: [], type: 'platform' };
  }
};

/**
 * Search Auction.com specifically
 */
export const searchAuctionCom = async (county: string) => searchPlatform(county, "Auction.com", "auction.com");

/**
 * Search Foreclosure.com specifically
 */
export const searchForeclosureCom = async (county: string) => searchPlatform(county, "Foreclosure.com", "foreclosure.com");

/**
 * Search for Official Government Tax Sales
 */
export const searchGovTaxSales = async (county: string): Promise<AuctionSearchResult> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find the official ${county} County, Georgia Tax Commissioner's tax sale website or the Sheriff's sale listing page.
      Do not give me third party aggregators. Look for .gov sites or the official designated auctioneer for the county.
      Summarize any upcoming tax sale dates found.`,
      config: { tools: [{ googleSearch: {} }] },
    });
    return parseResponse(response, "Official Gov/Tax Site", 'gov');
  } catch (error) {
    return { sourceName: "Official Gov/Tax Site", text: "Failed to retrieve data.", sources: [], type: 'gov' };
  }
};

/**
 * General Search (Legal Organs & Firms)
 */
export const searchGeneralAuctions = async (county: string): Promise<AuctionSearchResult> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find upcoming legal organ advertisements for foreclosure auctions in ${county} County, Georgia. 
      Check for major law firms like Rubin Lublin or Brock & Scott active in this county.`,
      config: { tools: [{ googleSearch: {} }] },
    });
    return parseResponse(response, "Legal Organs & Firms", 'general');
  } catch (error) {
    return { sourceName: "Legal Organs & Firms", text: "Failed to retrieve data.", sources: [], type: 'general' };
  }
};

/**
 * Find Auction Location using Google Maps Grounding
 */
export const findAuctionLocation = async (county: string): Promise<AuctionSearchResult> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Where are foreclosure auctions and tax sales physically held in ${county} County, Georgia? 
      Typically this is the County Courthouse steps. Find the specific location/address of the County Courthouse in ${county} County, GA.`,
      config: { tools: [{ googleMaps: {} }] },
    });
    return parseResponse(response, "Auction Location", 'location');
  } catch (error) {
    return { sourceName: "Auction Location", text: "Location data unavailable.", sources: [], type: 'location' };
  }
};
