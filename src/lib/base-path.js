const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const BASE_PATH =
  rawBasePath === "/" ? "" : rawBasePath.replace(/\/+$/, "");

const rawSiteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.newageoficial.com";

export const SITE_ORIGIN = rawSiteOrigin.replace(/\/+$/, "");

export function assetPath(path) {
  if (!path || !path.startsWith("/")) return path;
  if (!BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}
