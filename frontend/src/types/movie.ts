export interface User {
  id: string;
  username: string;
  email: string;
  display_name: string;
  first_name: string;
  last_name: string;
  birthday?: string | null;
  avatar_base64?: string | null;
  created_at: string;
  roles: string[];
}

export interface PersonLite {
  id: string;
  name: string;
  born?: number | null;
  born_date?: string | null;
  picture_url?: string | null;
}

export interface CastMember extends PersonLite {
  roles: string[];
}

export interface MoviePicture {
  id?: string;
  url: string;
  is_main: boolean;
}

export interface Review {
  user_id: string;
  user: string;
  rating: number;
  comment?: string | null;
}

export interface MovieSummary {
  id: string;
  title: string;
  released: number;
  tagline?: string | null;
  imdb_rating?: number | null;
  trailer_url?: string | null;
  genres?: Genre[];
  pictures: MoviePicture[];
  avg_rating: number | null;
  rating_count: number;
}

export interface Movie extends MovieSummary {
  cast: CastMember[];
  directors: PersonLite[];
  producers: PersonLite[];
  writers: PersonLite[];
  reviews: Review[];
  my_rating: Review | null;
}

export interface PersonDetail extends PersonLite {
  acted: { id: string; title: string; released: number; roles: string[] }[];
  directed: { id: string; title: string; released: number }[];
  produced: { id: string; title: string; released: number }[];
  wrote: { id: string; title: string; released: number }[];
}

export interface MovieListCast {
  actor: string;
  actor_id: string;
  roles: string[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface MovieListItem extends MovieSummary {
  directors: string[];
  producers: string[];
  writers: string[];
  cast: { actor: string; actor_id: string; roles: string[] }[];
}

export interface Genre {
  id: string;
  name: string;
  movie_count?: number;
}
