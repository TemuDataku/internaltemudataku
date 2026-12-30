export type Material = {
  title: string;
  body: string;
  kind: "Artikel" | "Video" | "PDF" | "Gambar" | "Tautan";
  source?: string;
};
