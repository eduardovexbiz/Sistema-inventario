// Saca los colores de la marca a partir del logo y los aplica a toda la app.

type RGB = [number, number, number];

const hex = (c: RGB) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const deHex = (h: string): RGB => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

function luminancia([r, g, b]: RGB) {
  const f = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function hsl([r, g, b]: RGB) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

/** Texto blanco o casi negro, el que contraste mejor con el fondo dado. */
export function textoSobre(fondo: string) {
  const L = luminancia(deHex(fondo));
  return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? "#14140f" : "#ffffff";
}

function oscurecer(c: RGB, f: number): RGB {
  return c.map((v) => v * f) as RGB;
}

export interface Paleta {
  primario: string;
  acento: string;
  alerta: string;
}

/** Lee la imagen del logo y propone primario (oscuro), acento (vivo) y alerta (rojizo). */
export async function paletaDesdeLogo(url: string): Promise<Paleta> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode();
  const lado = 64;
  const cv = document.createElement("canvas");
  cv.width = cv.height = lado;
  const cx = cv.getContext("2d", { willReadFrequently: true })!;
  cx.drawImage(img, 0, 0, lado, lado);
  const px = cx.getImageData(0, 0, lado, lado).data;

  const cubetas = new Map<number, { n: number; suma: RGB }>();
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 200) continue;
    const c: RGB = [px[i], px[i + 1], px[i + 2]];
    const { s, l } = hsl(c);
    if (l > 0.93 || (s < 0.08 && l > 0.8)) continue; // ignora el fondo blanco
    const k = ((c[0] >> 4) << 8) | ((c[1] >> 4) << 4) | (c[2] >> 4);
    const b = cubetas.get(k) ?? { n: 0, suma: [0, 0, 0] };
    b.n++;
    b.suma = [b.suma[0] + c[0], b.suma[1] + c[1], b.suma[2] + c[2]];
    cubetas.set(k, b);
  }
  const colores = [...cubetas.values()]
    .filter((b) => b.n > 6)
    .map((b) => ({ n: b.n, c: b.suma.map((v) => v / b.n) as RGB }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 12);
  if (!colores.length) return { primario: "#1f2937", acento: "#f59e0b", alerta: "#e5533d" };

  // Primario: el color frecuente más oscuro; si el logo es claro, se oscurece.
  const oscuros = colores.filter((x) => luminancia(x.c) < 0.12);
  let pri = (oscuros[0] ?? colores[0]).c;
  while (luminancia(pri) > 0.12) pri = oscurecer(pri, 0.85);

  // Acento: el más saturado y luminoso que se distinga del primario.
  const hp = hsl(pri).h;
  const acc = [...colores]
    .filter((x) => luminancia(x.c) > 0.15)
    .sort((a, b) => {
      const pa = hsl(a.c), pb = hsl(b.c);
      const da = Math.min(Math.abs(pa.h - hp), 360 - Math.abs(pa.h - hp)), db = Math.min(Math.abs(pb.h - hp), 360 - Math.abs(pb.h - hp));
      return pb.s * Math.sqrt(pb.l) * (db > 30 ? 1.4 : 1) * Math.log(b.n + 2) - pa.s * Math.sqrt(pa.l) * (da > 30 ? 1.4 : 1) * Math.log(a.n + 2);
    })[0]?.c ?? deHex("#f2a019");

  // Alerta: un rojo o naranja rojizo del logo, o uno por defecto.
  const rojo = colores.find((x) => {
    const { h, s, l } = hsl(x.c);
    return (h < 18 || h > 340) && s > 0.45 && l > 0.3 && l < 0.65 && hex(x.c) !== hex(acc);
  });

  return { primario: hex(pri), acento: hex(acc), alerta: rojo ? hex(rojo.c) : "#e5533d" };
}

export function aplicarPaleta(p: Paleta) {
  const r = document.documentElement.style;
  r.setProperty("--pri", p.primario);
  r.setProperty("--acc", p.acento);
  r.setProperty("--ale", p.alerta);
  r.setProperty("--sobre-pri", textoSobre(p.primario));
  r.setProperty("--sobre-acc", textoSobre(p.acento));
  r.setProperty("--sobre-ale", textoSobre(p.alerta));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", p.primario);
}
