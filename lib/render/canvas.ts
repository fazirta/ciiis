import type { FontName } from "../art/base";

type SvgNode = { tag: string; attr: Record<string, string>; children: SvgNode[]; text: string };
type PaintStyle = {
  fill: string;
  stroke: string;
  weight: number;
  cap: CanvasLineCap;
  join: CanvasLineJoin;
  color: string;
};
export type Ctx = CanvasRenderingContext2D;

const TAG_PATTERN = /<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>|([^<]+)/g;
const ATTR_PATTERN = /([\w:-]+)="([^"]*)"/g;
const TRANSFORM_PATTERN = /(translate|rotate|scale)\(([^)]*)\)/g;

const PRECISION = 16;

const cache = new Map<string, SvgNode[]>();
const paths = new Map<string, Path2D>();

const unescape = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

export function parse(svg: string): SvgNode[] {
  const existing = cache.get(svg);
  if (existing) return existing;
  const root: SvgNode = { tag: "", attr: {}, children: [], text: "" };
  const stack = [root];
  for (const [, close, tag, attr, single, text] of svg.matchAll(TAG_PATTERN)) {
    const parent = stack[stack.length - 1];
    if (text !== undefined) {
      parent.text += unescape(text);
    } else if (close) {
      stack.pop();
    } else {
      const node: SvgNode = {
        tag,
        attr: Object.fromEntries(Array.from(attr.matchAll(ATTR_PATTERN), (m) => [m[1], m[2]])),
        children: [],
        text: "",
      };
      parent.children.push(node);
      if (!single) stack.push(node);
    }
  }
  if (cache.size > 400) cache.clear();
  cache.set(svg, root.children);
  return root.children;
}

const FONT_VARS: Record<FontName, string> = {
  Gabarito: "--font-gabarito",
  Jakarta: "--font-jakarta",
  Mono: "--font-mono",
  Marker: "--font-marker",
  Typewriter: "--font-typewriter",
};
const families = new Map<string, string>();

export function fontFamilyOf(name: string) {
  let family = families.get(name);
  if (!family) {
    const variable = FONT_VARS[name as FontName];
    family =
      (variable && getComputedStyle(document.documentElement).getPropertyValue(variable).trim()) ||
      "sans-serif";
    families.set(name, family);
  }
  return family;
}

export async function loadFonts(svg: string) {
  const needed = new Set<string>();
  for (const m of svg.matchAll(/font-family="(\w+)" font-weight="(\d+)"/g)) needed.add(`${m[2]}|${m[1]}`);
  await Promise.all(
    Array.from(needed, (p) => {
      const [weight, name] = p.split("|");
      const primary = fontFamilyOf(name).split(",")[0];
      return document.fonts.load(`${weight} 24px ${primary}`, "Aa1").catch(() => []);
    }),
  );
}

const pathFrom = (d: string) => {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    if (paths.size > 3000) paths.clear();
    paths.set(d, p);
  }
  return p;
};
const toNumber = (s: string | undefined, initial = 0) => (s === undefined ? initial : Number(s));

function applyTransform(ctx: Ctx, t: string | undefined) {
  if (!t) return;
  for (const [, kind, content] of t.matchAll(TRANSFORM_PATTERN)) {
    const [a, b, c] = content
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (kind === "translate") ctx.translate(a, b || 0);
    else if (kind === "scale") ctx.scale(a, b ?? a);
    else {
      if (c !== undefined) ctx.translate(b, c);
      ctx.rotate((a * Math.PI) / 180);
      if (c !== undefined) ctx.translate(-b, -c);
    }
  }
}

function paintText(ctx: Ctx, node: SvgNode, style: PaintStyle) {
  const attrs = node.attr;
  const size = toNumber(attrs["font-size"], 12) * PRECISION;
  const fontAt = (px: number) =>
    `${attrs["font-weight"] ?? 500} ${px}px ${fontFamilyOf(attrs["font-family"] ?? "Jakarta")}`;
  ctx.font = fontAt(size);
  ctx.textAlign =
    attrs["text-anchor"] === "middle" ? "center" : attrs["text-anchor"] === "end" ? "right" : "left";
  ctx.textBaseline = "alphabetic";
  const max = toNumber(attrs["data-max-width"], Infinity) * PRECISION;
  const text = node.text + node.children.map((child) => child.text).join("");
  const width = ctx.measureText(text).width;
  if (width > max) ctx.font = fontAt((size * max) / width);
  const x = toNumber(attrs.x) * PRECISION;
  const y = toNumber(attrs.y) * PRECISION;
  ctx.scale(1 / PRECISION, 1 / PRECISION);
  if (style.stroke !== "none") {
    ctx.lineWidth = style.weight * PRECISION;
    ctx.lineJoin = "round";
    ctx.strokeStyle = style.stroke;
    ctx.strokeText(text, x, y);
  }
  if (node.children.length) {
    const start = { left: 0, center: 0.5, right: 1 }[ctx.textAlign as "left" | "center" | "right"];
    let at = x - ctx.measureText(text).width * start;
    ctx.textAlign = "left";
    for (const span of node.children) {
      ctx.fillStyle = span.attr.fill ?? style.fill;
      ctx.fillText(span.text, at, y);
      at += ctx.measureText(span.text).width;
    }
  } else if (style.fill !== "none") {
    ctx.fillStyle = style.fill;
    ctx.fillText(text, x, y);
  }
}

function shape(node: SvgNode): Path2D | null {
  const attrs = node.attr;
  if (node.tag === "path") return pathFrom(attrs.d);
  const p = new Path2D();
  if (node.tag === "circle") p.arc(toNumber(attrs.cx), toNumber(attrs.cy), toNumber(attrs.r), 0, Math.PI * 2);
  else if (node.tag === "ellipse")
    p.ellipse(
      toNumber(attrs.cx),
      toNumber(attrs.cy),
      toNumber(attrs.rx),
      toNumber(attrs.ry),
      0,
      0,
      Math.PI * 2,
    );
  else if (node.tag === "rect") {
    const [w, h] = [toNumber(attrs.width), toNumber(attrs.height)];
    const r = Math.min(toNumber(attrs.rx), w / 2, h / 2);
    if (r > 0) p.roundRect(toNumber(attrs.x), toNumber(attrs.y), w, h, r);
    else p.rect(toNumber(attrs.x), toNumber(attrs.y), w, h);
  } else return null;
  return p;
}

function paintNode(ctx: Ctx, node: SvgNode, inherited: PaintStyle) {
  const attrs = node.attr;
  const color = attrs.color ?? inherited.color;
  const resolveColor = (s: string) => (s === "currentColor" ? color : s);
  const style: PaintStyle = {
    color,
    fill: resolveColor(attrs.fill ?? inherited.fill),
    stroke: resolveColor(attrs.stroke ?? inherited.stroke),
    weight: toNumber(attrs["stroke-width"], inherited.weight),
    cap: (attrs["stroke-linecap"] as CanvasLineCap) ?? inherited.cap,
    join: (attrs["stroke-linejoin"] as CanvasLineJoin) ?? inherited.join,
  };
  ctx.save();
  applyTransform(ctx, attrs.transform);
  if (attrs.opacity) ctx.globalAlpha *= Number(attrs.opacity);
  if (node.tag === "g") {
    for (const child of node.children) paintNode(ctx, child, style);
  } else if (node.tag === "text") {
    paintText(ctx, node, style);
  } else {
    const p = shape(node);
    if (p) {
      if (style.fill !== "none") {
        ctx.fillStyle = style.fill;
        ctx.fill(p, attrs["fill-rule"] === "evenodd" ? "evenodd" : "nonzero");
      }
      if (style.stroke !== "none") {
        ctx.strokeStyle = style.stroke;
        ctx.lineWidth = style.weight;
        ctx.lineCap = style.cap;
        ctx.lineJoin = style.join;
        ctx.setLineDash(
          attrs["stroke-dasharray"] ? attrs["stroke-dasharray"].split(/[\s,]+/).map(Number) : [],
        );
        ctx.stroke(p);
      }
    }
  }
  ctx.restore();
}

export function paint(ctx: Ctx, svg: string) {
  const initial: PaintStyle = {
    fill: "#000",
    stroke: "none",
    weight: 1,
    cap: "butt",
    join: "miter",
    color: "#000",
  };
  for (const node of parse(svg)) paintNode(ctx, node, initial);
}

export function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = Math.round(w);
  el.height = Math.round(h);
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.imageSmoothingQuality = "high";
  return [el, ctx] as const;
}

export const toBlob = (el: HTMLCanvasElement, type = "image/jpeg", quality = 0.92) =>
  new Promise<Blob>((resolve, reject) =>
    el.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Image encoding failed"))), type, quality),
  );
