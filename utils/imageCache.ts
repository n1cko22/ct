const loaded = new Set<string>();
export const ImageMemoryCache = {
  has: (url?: string) => !!url && loaded.has(url),
  add: (url?: string) => { if (url) loaded.add(url); }
};