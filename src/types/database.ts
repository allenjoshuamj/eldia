export type Visibility = 'private' | 'public';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  author_id: string;
  title: string;
  summary: string | null;
  content: string;
  subject: string | null;
  visibility: Visibility;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  is_archived: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

