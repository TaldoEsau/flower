export type PoemSource = "poetrydb" | "brazilian_curated";
export type PoemLanguage = "en" | "pt";

export type PoemItem = {
  id: string;
  source: PoemSource;
  language: PoemLanguage;
  title: string;
  author: string;
  lines: string[];
  note?: string;
};

export type SelectedGiftPoem = PoemItem;

export type PoetryDbRawResponse = {
  title: string;
  author: string;
  lines: string[];
  linecount: string;
};
