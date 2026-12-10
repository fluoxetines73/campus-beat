// Kiểu dữ liệu theo hợp đồng API trong docs/report/chapters/c6_data_api.

export type Kind = 'video' | 'track' | 'article';
export type Status = 'published' | 'withdrawn';
export type Provider = 'youtube' | 'jamendo';
export type Category = 'scholarship' | 'job' | 'volunteer' | 'event' | 'other';

export type Card = {
  id: string;
  kind: Kind;
  title: string;
  published_at: string;
  artwork_url: string | null;
  creator: string | null;
  category: Category | null;
};

export type Media = {
  provider: Provider;
  external_id: string;
  source_url: string;
  duration_s: number | null;
  license_url: string | null;
};

export type Article = {
  body: string;
  organization: string | null;
  source_url: string | null;
};

export type Detail = Card & { media: Media | null; article: Article | null };

export type Saved = {
  item_id: string;
  kind: Kind;
  saved_at: string;
  status: Status;
  item: Card | null;
};

export type AdminCard = Card & { status: Status; updated_at: string };

export type AdminDetail = Detail & {
  status: Status;
  updated_at: string;
  withdrawn_at: string | null;
  cover_path: string | null;
};

export type ArticleInput = {
  title: string;
  category: Category;
  body: string;
  cover_path: string;
  organization: string | null;
  source_url: string | null;
};

export type Preview = {
  kind: 'video' | 'track';
  title: string;
  creator: string;
  artwork_url: string | null;
  media: Media;
};

export type Cursor = { at: string; id: string };
export type Page<T> = { rows: T[]; next_cursor: Cursor | null };

export type HomeFeed = { videos: Card[]; tracks: Card[]; articles: Card[] };
export type SavedState = { item_id: string; saved: boolean; saved_at: string | null };
export type Role = 'user' | 'admin';

type PageArgs = { p_limit?: number; p_cursor?: Cursor | null };

export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: {
      get_home: { Args: Record<string, never>; Returns: HomeFeed };
      list_catalog: {
        Args: { p_kind: Kind; p_q?: string; p_category?: Category | null } & PageArgs;
        Returns: Page<Card>;
      };
      get_item: { Args: { p_item_id: string }; Returns: Detail };
      list_saved: { Args: { p_kind?: Kind | null } & PageArgs; Returns: Page<Saved> };
      save_item: { Args: { p_item_id: string }; Returns: { item_id: string; saved_at: string; saved: true } };
      unsave_item: { Args: { p_item_id: string }; Returns: { item_id: string; saved: false } };
      get_saved_state: { Args: { p_item_id: string }; Returns: SavedState };
      get_account_role: { Args: Record<string, never>; Returns: { role: Role } };
      admin_list_items: {
        Args: { p_kind?: Kind | null; p_status?: Status | null } & PageArgs;
        Returns: Page<AdminCard>;
      };
      admin_get_item: { Args: { p_item_id: string }; Returns: AdminDetail };
      admin_write_article: {
        Args: {
          p_mode: 'create' | 'edit';
          p_item_id: string;
          p_article: ArticleInput;
          p_expected_updated_at?: string | null;
        };
        Returns: AdminDetail;
      };
      admin_set_status: {
        Args: { p_item_id: string; p_status: Status; p_expected_updated_at: string };
        Returns: AdminDetail;
      };
    };
  };
};
