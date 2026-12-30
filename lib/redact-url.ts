export const redactPath = (pathname: string) =>
  pathname.replace(/^\/h\/[^/]+/, "/h/[id]").replace(/^\/s\/[^/]+/, "/s/[code]");

export function redactUrl(url: string) {
  const { origin, pathname } = new URL(url);
  return origin + redactPath(pathname);
}
