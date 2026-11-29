type Kind = 'video' | 'track' | 'article';
type Category = 'scholarship' | 'job' | 'volunteer' | 'event' | 'other';

export type Card = {
  id: string;
  kind: Kind;
  title: string;
  published_at: string;
  artwork_url: string | null;
  creator: string | null;
  category: Category | null;
};

export type HomeFeed = { videos: Card[]; tracks: Card[]; articles: Card[] };

export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: {
      get_home: { Args: Record<string, never>; Returns: HomeFeed };
    };
  };
};
