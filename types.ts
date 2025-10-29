export interface Chapter {
  title: string;
  outline: string;
  content?: string; // Content is optional, as it's generated on demand
}

export interface Book {
  title: string;
  chapters: Chapter[];
}
