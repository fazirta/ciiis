export function redactUrl(url: string) {
  const { origin, pathname } = new URL(url);
  return origin + pathname.replace(/^\/h\/[^/]+/, "/h/[id]").replace(/^\/s\/[^/]+/, "/s/[code]");
}
