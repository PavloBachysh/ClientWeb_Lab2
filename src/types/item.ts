export const CATEGORIES = ["comedy", "fantasy", "detective", "horror", "action", "thriller"] as const;

export type Category = (typeof CATEGORIES)[number];

// export const SIZE_UNITS = ["мл", "г"] as const;

// export type SizeUnit = (typeof SIZE_UNITS)[number];

export interface Season {
  title: string;
  year: number;
  episodesCount: number;
}

export interface Item {
  readonly id: string;
  title: string;
  image: string;
  imageAlt: string;
  type: "film" | "series";
  category: Category;
  year: number;
  addedAt: string;
  plot: string;
  code: string;
  watched: boolean;
  fullDescription: string | null;
  rating: number;
}

export interface Film extends Item {
    type: "film";
    duration: number;
}

export interface Series extends Item {
    type: "series";
    seasons: readonly Season[];
}

export type ItemType = Film | Series;

export type NewItem = Omit<Film, "id"> | Omit<Series, "id">;