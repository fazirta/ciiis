export type IdFilter =
  | "asli"
  | "studio"
  | "magrib"
  | "ac"
  | "jadul"
  | "hitamputih"
  | "struk"
  | "koran"
  | "fotokopi"
  | "sirup"
  | "konser";

type Resep = {
  terang?: number;
  kontras?: number;
  jenuh?: number;
  hangat?: number;
  pudar?: number;
  butir?: number;
  redup?: number;
  halus?: number;
  mode?: 0 | 1 | 2 | 3 | 4;
  sel?: number;
  gelap?: readonly [number, number, number];
  cerah?: readonly [number, number, number];
};
export type Filter = { id: IdFilter; nama: string; resep: Resep | null };

export const DAFTAR_FILTER: readonly Filter[] = [
  { id: "asli", nama: "Asli", resep: null },
  {
    id: "studio",
    nama: "Studio",
    resep: { terang: 0.07, kontras: 1.06, jenuh: 1.06, hangat: 0.02, halus: 0.5 },
  },
  {
    id: "magrib",
    nama: "Magrib",
    resep: { terang: 0.03, kontras: 1.04, jenuh: 1.12, hangat: 0.13, redup: 0.22 },
  },
  { id: "ac", nama: "AC 16°", resep: { terang: 0.03, kontras: 1.05, jenuh: 0.92, hangat: -0.1 } },
  {
    id: "jadul",
    nama: "Jadul",
    resep: { terang: 0.02, kontras: 0.94, jenuh: 0.78, hangat: 0.09, pudar: 0.14, butir: 0.09, redup: 0.35 },
  },
  { id: "hitamputih", nama: "Hitam putih", resep: { kontras: 1.18, jenuh: 0, butir: 0.05, redup: 0.2 } },
  { id: "struk", nama: "Struk", resep: { mode: 1, sel: 230, terang: 0.06, kontras: 1.2 } },
  { id: "koran", nama: "Koran", resep: { mode: 2, sel: 96, terang: 0.05, kontras: 1.15 } },
  { id: "fotokopi", nama: "Fotokopi", resep: { mode: 3, terang: 0.05, kontras: 1.9, butir: 0.12 } },
  {
    id: "sirup",
    nama: "Sirup",
    resep: { mode: 4, kontras: 1.1, gelap: [0.42, 0.02, 0.1], cerah: [1, 0.86, 0.84] },
  },
  {
    id: "konser",
    nama: "Konser",
    resep: { mode: 4, kontras: 1.15, gelap: [0.2, 0.05, 0.48], cerah: [0.42, 1, 0.9] },
  },
];
export const cariFilter = (id: string) => DAFTAR_FILTER.find((f) => f.id === id) ?? DAFTAR_FILTER[0];

const TITIK = `#version 300 es
in vec2 a;
out vec2 v;
void main() {
  v = vec2(a.x * .5 + .5, .5 - a.y * .5);
  gl_Position = vec4(a, 0., 1.);
}`;

const WARNA = `#version 300 es
precision highp float;
in vec2 v;
out vec4 hasil;
uniform sampler2D foto;
uniform vec2 ukuran;
uniform float terang, kontras, jenuh, hangat, pudar, butir, redup, halus, sel, kuat;
uniform int mode;
uniform vec3 gelap, cerah;

float acak(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float cahaya(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
vec3 dasar(vec3 c) {
  c += terang;
  c = (c - .5) * kontras + .5;
  c = mix(vec3(cahaya(c)), c, jenuh);
  c.r += hangat; c.b -= hangat; c.g += hangat * .28;
  c = c * (1. - pudar) + pudar * vec3(.62, .58, .55);
  return clamp(c, 0., 1.);
}
vec3 lembut(vec2 u) {
  vec3 pusat = texture(foto, u).rgb;
  vec3 jumlah = pusat; float bobot = 1.;
  vec2 px = 2.2 * vec2(1., ukuran.x / ukuran.y) / 720.;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
    vec3 t = texture(foto, u + vec2(i, j) * px).rgb;
    float w = exp(-dot(t - pusat, t - pusat) * 90.);
    jumlah += t * w; bobot += w;
  }
  return mix(pusat, jumlah / bobot, halus);
}
float bayer(ivec2 p) {
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[(p.y % 4) * 4 + p.x % 4]) + .5) / 16.;
}

void main() {
  vec3 asal = texture(foto, v).rgb;
  vec3 c = halus > 0. ? lembut(v) : asal;
  vec2 grid = vec2(sel, sel * ukuran.y / ukuran.x);
  if (mode == 1) {
    vec2 p = floor(v * grid);
    float g = cahaya(dasar(texture(foto, (p + .5) / grid).rgb));
    c = mix(vec3(.13), vec3(1.), step(bayer(ivec2(p)), g));
  } else if (mode == 2) {
    float s = .7071;
    vec2 q = mat2(s, -s, s, s) * (v * grid);
    vec2 pusat = floor(q) + .5;
    vec2 balik = (mat2(s, s, -s, s) * pusat) / grid;
    float g = cahaya(dasar(texture(foto, balik).rgb));
    float r = sqrt(clamp(1. - g, 0., 1.)) * .74;
    float d = length(q - pusat);
    float aa = fwidth(d);
    vec3 titik = mix(vec3(.12, .11, .1), vec3(.93, .91, .86), smoothstep(r - aa, r + aa, d));
    c = mix(titik, vec3(cahaya(dasar(asal))) * vec3(.95, .93, .88), .34);
  } else if (mode == 3) {
    float g = cahaya(dasar(c));
    g += (acak(floor(v * ukuran * .5)) - .5) * butir * 2.;
    g += (acak(vec2(floor(v.x * 190.), 3.)) - .5) * .07;
    c = vec3(smoothstep(.12, .9, g));
  } else if (mode == 4) {
    float g = cahaya(dasar(c));
    c = mix(gelap, cerah, smoothstep(.03, .97, g));
  } else {
    c = dasar(c);
    c += (acak(floor(v * ukuran / max(1., ukuran.x / 720.))) - .5) * butir;
    vec2 d = (v - .5) * vec2(1., .9);
    c *= 1. - redup * smoothstep(.12, .52, dot(d, d) * 1.6);
  }
  hasil = vec4(mix(asal, clamp(c, 0., 1.), kuat), 1.);
}`;

export type Penyaring = {
  el: HTMLCanvasElement;
  saring: (sumber: TexImageSource, w: number, h: number, f: Filter, kuat?: number) => HTMLCanvasElement;
  tutup: () => void;
};

export function buatPenyaring(): Penyaring | null {
  const el = document.createElement("canvas");
  const gl = el.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const rakit = (jenis: number, kode: string) => {
    const s = gl.createShader(jenis)!;
    gl.shaderSource(s, kode);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, rakit(gl.VERTEX_SHADER, TITIK));
  gl.attachShader(program, rakit(gl.FRAGMENT_SHADER, WARNA));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const letakTitik = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(letakTitik);
  gl.vertexAttribPointer(letakTitik, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, n] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, n);

  const letak = new Map<string, WebGLUniformLocation | null>();
  const u = (nama: string) => {
    if (!letak.has(nama)) letak.set(nama, gl.getUniformLocation(program, nama));
    return letak.get(nama)!;
  };

  return {
    el,
    saring(sumber, w, h, f, kuat = 1) {
      const r = f.resep ?? {};
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sumber);
      gl.uniform2f(u("ukuran"), w, h);
      gl.uniform1f(u("terang"), r.terang ?? 0);
      gl.uniform1f(u("kontras"), r.kontras ?? 1);
      gl.uniform1f(u("jenuh"), r.jenuh ?? 1);
      gl.uniform1f(u("hangat"), r.hangat ?? 0);
      gl.uniform1f(u("pudar"), r.pudar ?? 0);
      gl.uniform1f(u("butir"), r.butir ?? 0);
      gl.uniform1f(u("redup"), r.redup ?? 0);
      gl.uniform1f(u("halus"), r.halus ?? 0);
      gl.uniform1f(u("sel"), r.sel ?? 100);
      gl.uniform1f(u("kuat"), f.resep ? kuat : 0);
      gl.uniform1i(u("mode"), r.mode ?? 0);
      gl.uniform3fv(u("gelap"), r.gelap ?? [0, 0, 0]);
      gl.uniform3fv(u("cerah"), r.cerah ?? [1, 1, 1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return el;
    },
    tutup: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

let bersama: Penyaring | null | undefined;
export function penyaring() {
  if (bersama === undefined) {
    bersama = buatPenyaring();
    bersama?.el.addEventListener("webglcontextlost", () => (bersama = undefined), { once: true });
  }
  return bersama;
}
