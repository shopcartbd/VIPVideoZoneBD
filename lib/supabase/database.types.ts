/**
 * Hand-written TypeScript types for the VIPVideoZoneBD database.
 *
 * These mirror supabase/migrations/20260101000000_initial_schema.sql
 * exactly. After running the migration you can regenerate them with:
 *
 *   npx supabase gen types typescript --project-id <PROJECT_ID> > lib/supabase/database.types.ts
 *
 * (requires the Supabase CLI: https://supabase.com/docs/guides/cli)
 */

export type ContentStatus = "draft" | "published" | "archived";
export type UserRole = "admin" | "user";

type PublicTables = Database["public"]["Tables"];
export type Profile = PublicTables["profiles"]["Row"];
export type Category = PublicTables["categories"]["Row"];
export type Movie = PublicTables["movies"]["Row"];
export type Series = PublicTables["series"]["Row"];
export type Season = PublicTables["seasons"]["Row"];
export type Episode = PublicTables["episodes"]["Row"];
export type Advertisement = PublicTables["advertisements"]["Row"];
export type SiteSetting = PublicTables["site_settings"]["Row"];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };

      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };

      movies: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          poster_url: string | null;
          backdrop_url: string | null;
          category_id: string | null;
          language: string | null;
          genre: string | null;
          release_year: number | null;
          quality: string | null;
          file_size: string | null;
          external_video_url: string | null;
          external_download_url: string | null;
          tmdb_id: number | null;
          tmdb_rating: number | null;
          official_watch_url: string | null;
          status: ContentStatus;
          featured: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          poster_url?: string | null;
          backdrop_url?: string | null;
          category_id?: string | null;
          language?: string | null;
          genre?: string | null;
          release_year?: number | null;
          quality?: string | null;
          file_size?: string | null;
          external_video_url?: string | null;
          external_download_url?: string | null;
          tmdb_id?: number | null;
          tmdb_rating?: number | null;
          official_watch_url?: string | null;
          status?: ContentStatus;
          featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          poster_url?: string | null;
          backdrop_url?: string | null;
          category_id?: string | null;
          language?: string | null;
          genre?: string | null;
          release_year?: number | null;
          quality?: string | null;
          file_size?: string | null;
          external_video_url?: string | null;
          external_download_url?: string | null;
          tmdb_id?: number | null;
          tmdb_rating?: number | null;
          official_watch_url?: string | null;
          status?: ContentStatus;
          featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "movies_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          }
        ];
      };

      series: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          poster_url: string | null;
          language: string | null;
          genre: string | null;
          release_year: number | null;
          tmdb_id: number | null;
          tmdb_rating: number | null;
          official_watch_url: string | null;
          status: ContentStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          poster_url?: string | null;
          language?: string | null;
          genre?: string | null;
          release_year?: number | null;
          tmdb_id?: number | null;
          tmdb_rating?: number | null;
          official_watch_url?: string | null;
          status?: ContentStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          poster_url?: string | null;
          language?: string | null;
          genre?: string | null;
          release_year?: number | null;
          tmdb_id?: number | null;
          tmdb_rating?: number | null;
          official_watch_url?: string | null;
          status?: ContentStatus;
          created_at?: string;
        };
        Relationships: [];
      };

      seasons: {
        Row: {
          id: string;
          series_id: string;
          season_number: number;
          title: string | null;
        };
        Insert: {
          id?: string;
          series_id: string;
          season_number: number;
          title?: string | null;
        };
        Update: {
          id?: string;
          series_id?: string;
          season_number?: number;
          title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "seasons_series_id_fkey";
            columns: ["series_id"];
            isOneToOne: false;
            referencedRelation: "series";
            referencedColumns: ["id"];
          }
        ];
      };

      episodes: {
        Row: {
          id: string;
          series_id: string;
          season_id: string | null;
          episode_number: number;
          title: string;
          description: string | null;
          thumbnail_url: string | null;
          duration: string | null;
          external_video_url: string | null;
          external_download_url: string | null;
          status: ContentStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          series_id: string;
          season_id?: string | null;
          episode_number: number;
          title: string;
          description?: string | null;
          thumbnail_url?: string | null;
          duration?: string | null;
          external_video_url?: string | null;
          external_download_url?: string | null;
          status?: ContentStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          series_id?: string;
          season_id?: string | null;
          episode_number?: number;
          title?: string;
          description?: string | null;
          thumbnail_url?: string | null;
          duration?: string | null;
          external_video_url?: string | null;
          external_download_url?: string | null;
          status?: ContentStatus;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "episodes_series_id_fkey";
            columns: ["series_id"];
            isOneToOne: false;
            referencedRelation: "series";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "episodes_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          }
        ];
      };

      advertisements: {
        Row: {
          id: string;
          name: string;
          ad_type: string;
          ad_code: string | null;
          placement: string;
          is_active: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          ad_type: string;
          ad_code?: string | null;
          placement: string;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          ad_type?: string;
          ad_code?: string | null;
          placement?: string;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      site_settings: {
        Row: {
          id: string;
          setting_key: string;
          setting_value: string | null;
        };
        Insert: {
          id?: string;
          setting_key: string;
          setting_value?: string | null;
        };
        Update: {
          id?: string;
          setting_key?: string;
          setting_value?: string | null;
        };
        Relationships: [];
      };
    };

    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
