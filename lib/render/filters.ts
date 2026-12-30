export type FilterId =
  | "original"
  | "studio"
  | "sunset"
  | "ac"
  | "vintage"
  | "flash"
  | "mono"
  | "receipt"
  | "newsprint"
  | "photocopy"
  | "syrup"
  | "concert";

type Recipe = {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  warmth?: number;
  fade?: number;
  grain?: number;
  vignette?: number;
  softness?: number;
  mode?: 0 | 1 | 2 | 3 | 4;
  cells?: number;
  shadows?: readonly [number, number, number];
  highlights?: readonly [number, number, number];
};
export type Filter = { id: FilterId; name: string; recipe: Recipe | null };

export const FILTERS: readonly Filter[] = [
  { id: "original", name: "Asli", recipe: null },
  {
    id: "studio",
    name: "Studio",
    recipe: { brightness: 0.07, contrast: 1.06, saturation: 1.06, warmth: 0.02, softness: 0.5 },
  },
  {
    id: "sunset",
    name: "Magrib",
    recipe: { brightness: 0.03, contrast: 1.04, saturation: 1.12, warmth: 0.13, vignette: 0.22 },
  },
  { id: "ac", name: "AC 16°", recipe: { brightness: 0.03, contrast: 1.05, saturation: 0.92, warmth: -0.1 } },
  {
    id: "vintage",
    name: "Jadul",
    recipe: {
      brightness: 0.02,
      contrast: 0.94,
      saturation: 0.78,
      warmth: 0.09,
      fade: 0.14,
      grain: 0.09,
      vignette: 0.35,
    },
  },
  {
    id: "flash",
    name: "Flash",
    recipe: { brightness: 0.1, contrast: 1.22, saturation: 1.08, warmth: -0.03, vignette: 0.55, grain: 0.06 },
  },
  { id: "mono", name: "Hitam putih", recipe: { contrast: 1.18, saturation: 0, grain: 0.05, vignette: 0.2 } },
  { id: "receipt", name: "Struk", recipe: { mode: 1, cells: 230, brightness: 0.06, contrast: 1.2 } },
  { id: "newsprint", name: "Koran", recipe: { mode: 2, cells: 96, brightness: 0.05, contrast: 1.15 } },
  { id: "photocopy", name: "Fotokopi", recipe: { mode: 3, brightness: 0.05, contrast: 1.9, grain: 0.12 } },
  {
    id: "syrup",
    name: "Sirup",
    recipe: { mode: 4, contrast: 1.1, shadows: [0.42, 0.02, 0.1], highlights: [1, 0.86, 0.84] },
  },
  {
    id: "concert",
    name: "Konser",
    recipe: { mode: 4, contrast: 1.15, shadows: [0.2, 0.05, 0.48], highlights: [0.42, 1, 0.9] },
  },
];
export const findFilter = (id: string) => FILTERS.find((f) => f.id === id) ?? FILTERS[0];

const VERTEX_SHADER = `#version 300 es
in vec2 a;
out vec2 v;
void main() {
  v = vec2(a.x * .5 + .5, .5 - a.y * .5);
  gl_Position = vec4(a, 0., 1.);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 v;
out vec4 outColor;
uniform sampler2D photo;
uniform vec2 size;
uniform float brightness, contrast, saturation, warmth, fade, grain, vignette, softness, cells, strength;
uniform int mode;
uniform vec3 shadows, highlights;

float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float luma(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
vec3 grade(vec3 c) {
  c += brightness;
  c = (c - .5) * contrast + .5;
  c = mix(vec3(luma(c)), c, saturation);
  c.r += warmth; c.b -= warmth; c.g += warmth * .28;
  c = c * (1. - fade) + fade * vec3(.62, .58, .55);
  return clamp(c, 0., 1.);
}
vec3 soften(vec2 u) {
  vec3 center = texture(photo, u).rgb;
  vec3 sum = center; float weight = 1.;
  vec2 px = 2.2 * vec2(1., size.x / size.y) / 720.;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
    vec3 t = texture(photo, u + vec2(i, j) * px).rgb;
    float w = exp(-dot(t - center, t - center) * 90.);
    sum += t * w; weight += w;
  }
  return mix(center, sum / weight, softness);
}
float bayer(ivec2 p) {
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[(p.y % 4) * 4 + p.x % 4]) + .5) / 16.;
}

void main() {
  vec3 source = texture(photo, v).rgb;
  vec3 c = softness > 0. ? soften(v) : source;
  vec2 grid = vec2(cells, cells * size.y / size.x);
  if (mode == 1) {
    vec2 p = floor(v * grid);
    float g = luma(grade(texture(photo, (p + .5) / grid).rgb));
    c = mix(vec3(.13), vec3(1.), step(bayer(ivec2(p)), g));
  } else if (mode == 2) {
    float s = .7071;
    vec2 q = mat2(s, -s, s, s) * (v * grid);
    vec2 center = floor(q) + .5;
    vec2 back = (mat2(s, s, -s, s) * center) / grid;
    float g = luma(grade(texture(photo, back).rgb));
    float r = sqrt(clamp(1. - g, 0., 1.)) * .74;
    float d = length(q - center);
    float aa = fwidth(d);
    vec3 spot = mix(vec3(.12, .11, .1), vec3(.93, .91, .86), smoothstep(r - aa, r + aa, d));
    c = mix(spot, vec3(luma(grade(source))) * vec3(.95, .93, .88), .34);
  } else if (mode == 3) {
    float g = luma(grade(c));
    g += (noise(floor(v * size * .5)) - .5) * grain * 2.;
    g += (noise(vec2(floor(v.x * 190.), 3.)) - .5) * .07;
    c = vec3(smoothstep(.12, .9, g));
  } else if (mode == 4) {
    float g = luma(grade(c));
    c = mix(shadows, highlights, smoothstep(.03, .97, g));
  } else {
    c = grade(c);
    c += (noise(floor(v * size / max(1., size.x / 720.))) - .5) * grain;
    vec2 d = (v - .5) * vec2(1., .9);
    c *= 1. - vignette * smoothstep(.12, .52, dot(d, d) * 1.6);
  }
  outColor = vec4(mix(source, clamp(c, 0., 1.), strength), 1.);
}`;

export type FilterEngine = {
  el: HTMLCanvasElement;
  apply: (source: TexImageSource, w: number, h: number, f: Filter, strength?: number) => HTMLCanvasElement;
  close: () => void;
};

export function createFilterEngine(): FilterEngine | null {
  const el = document.createElement("canvas");
  const gl = el.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const compile = (kind: number, code: string) => {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const positionLocation = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [name, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value);

  const locations = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name)!;
  };

  return {
    el,
    apply(source, w, h, f, strength = 1) {
      const recipe = f.recipe ?? {};
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.uniform2f(uniform("size"), w, h);
      gl.uniform1f(uniform("brightness"), recipe.brightness ?? 0);
      gl.uniform1f(uniform("contrast"), recipe.contrast ?? 1);
      gl.uniform1f(uniform("saturation"), recipe.saturation ?? 1);
      gl.uniform1f(uniform("warmth"), recipe.warmth ?? 0);
      gl.uniform1f(uniform("fade"), recipe.fade ?? 0);
      gl.uniform1f(uniform("grain"), recipe.grain ?? 0);
      gl.uniform1f(uniform("vignette"), recipe.vignette ?? 0);
      gl.uniform1f(uniform("softness"), recipe.softness ?? 0);
      gl.uniform1f(uniform("cells"), recipe.cells ?? 100);
      gl.uniform1f(uniform("strength"), f.recipe ? strength : 0);
      gl.uniform1i(uniform("mode"), recipe.mode ?? 0);
      gl.uniform3fv(uniform("shadows"), recipe.shadows ?? [0, 0, 0]);
      gl.uniform3fv(uniform("highlights"), recipe.highlights ?? [1, 1, 1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return el;
    },
    close: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

let shared: FilterEngine | null | undefined;
export function filterEngine() {
  if (shared === undefined) {
    shared = createFilterEngine();
    shared?.el.addEventListener("webglcontextlost", () => (shared = undefined), { once: true });
  }
  return shared;
}
