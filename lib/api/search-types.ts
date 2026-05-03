export type GlobalSearchResult = {
  id: string;
  type: "ticket" | "user" | "knowledge_base";
  title: string;
  description: string;
  url: string;
};
