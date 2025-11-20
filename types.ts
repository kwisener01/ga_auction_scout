export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeId?: string;
  };
}

export interface AuctionSearchResult {
  sourceName: string;
  text: string;
  sources: GroundingChunk[];
  type: 'general' | 'platform' | 'gov' | 'location';
}

export interface CountyData {
  name: string;
  slug: string;
}
