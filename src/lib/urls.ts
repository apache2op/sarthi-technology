export const basePath = import.meta.env.BASE_URL;

/**
 * Prefix a site-root path with Astro's configured base path.
 * Anchors, relative paths and external URLs are returned untouched.
 */
export function withBase(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const prefix = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
  return `${prefix}${path}`;
}
