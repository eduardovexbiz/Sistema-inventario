import type { LineaVenta, Producto } from "./tipos";

export const usd = (v: number) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const bs = (v: number) => "Bs " + v.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const red = (v: number) => Math.round(v * 100) / 100;

export function conIva(p: Pick<Producto, "precio_usd" | "aplica_iva">, ivaPct: number) {
  return p.aplica_iva ? p.precio_usd * (1 + ivaPct / 100) : p.precio_usd;
}

export function totales(items: LineaVenta[], ivaPct: number) {
  const subtotal = red(items.reduce((a, l) => a + l.precio_usd * l.cantidad, 0));
  const iva = red(items.reduce((a, l) => a + (l.aplica_iva ? l.precio_usd * l.cantidad * (ivaPct / 100) : 0), 0));
  return { subtotal, iva, total: red(subtotal + iva) };
}

export const stockBajo = (p: Producto) => p.stock <= p.stock_min;
