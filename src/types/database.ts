export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Insert<Row, Required extends keyof Row> = Partial<Row> & Pick<Row, Required>;
type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Insert<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

type Profile = { id: string; username: string | null; bio: string | null; avatar_url: string | null; is_public: boolean; created_at: string; updated_at: string };
type Book = { id: string; catalog_key: string; title: string | null; subtitle: string | null; description: string | null; authors: string[]; isbn_10: string | null; isbn_13: string | null; publisher: string | null; published_date: string | null; language: string | null; page_count: number | null; cover_url: string | null; genres: string[]; metadata_expires_at: string | null; created_at: string; updated_at: string };
type BookSource = { id: string; book_id: string; provider: "google_books" | "open_library"; external_id: string; external_url: string | null; kind: "work" | "edition" | "volume" | null; field_provenance: Json; fetched_at: string; expires_at: string | null };
type UserBook = { id: string; user_id: string; book_id: string; status: "want_to_read" | "reading" | "read"; favorite: boolean; wishlist: boolean; progress: number; rating: number | null; private_note: string | null; created_at: string; updated_at: string };
type Collection = { id: string; user_id: string; name: string; description: string | null; created_at: string; updated_at: string };
type CollectionBook = { id: string; collection_id: string; book_id: string; position: number; added_at: string };
type UserPreferences = { user_id: string; interests: string[]; preferred_genres: string[]; reading_level: "beginner" | "intermediate" | "advanced" | null; preferred_languages: string[]; avoid_topics: string[]; created_at: string; updated_at: string };
type AiRequest = { id: string; user_id: string | null; query_hash: string | null; query_length: number | null; provider: string | null; model: string | null; status: "pending" | "succeeded" | "failed" | "fallback" | "quota_exceeded"; error_code: string | null; latency_ms: number | null; input_tokens: number | null; output_tokens: number | null; estimated_cost_usd: number | null; created_at: string; completed_at: string | null };
type Recommendation = { id: string; request_id: string; user_id: string | null; book_id: string; rank: number; reason: string; score: number | null; provider: string | null; created_at: string };
type RecommendationFeedback = { id: string; recommendation_id: string; user_id: string; value: -1 | 1; created_at: string; updated_at: string };
type RateLimit = { id: string; scope: "user" | "ip" | "global"; key_hash: string; window_seconds: number; bucket_start: string; hits: number; expires_at: string };
type ProductEvent = { id: string; event_name: "search" | "search_to_book_click" | "shelf_add" | "save" | "ai_feedback" | "zero_result" | "returning_user"; user_id: string | null; book_id: string | null; request_id: string | null; metadata: Json; created_at: string };

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, "id">;
      books: Table<Book, "catalog_key">;
      book_sources: Table<BookSource, "book_id" | "provider" | "external_id">;
      user_books: Table<UserBook, "user_id" | "book_id">;
      collections: Table<Collection, "user_id" | "name">;
      collection_books: Table<CollectionBook, "collection_id" | "book_id">;
      user_preferences: Table<UserPreferences, "user_id">;
      ai_requests: Table<AiRequest>;
      recommendations: Table<Recommendation, "request_id" | "book_id" | "rank" | "reason">;
      recommendation_feedback: Table<RecommendationFeedback, "recommendation_id" | "user_id" | "value">;
      rate_limits: Table<RateLimit, "scope" | "key_hash" | "window_seconds" | "bucket_start" | "expires_at">;
      product_events: Table<ProductEvent, "event_name">;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
