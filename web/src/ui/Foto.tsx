import type { Producto } from "../data/tipos";
import { IcLata, IcPieza } from "./iconos";

// Tonos para productos sin foto, derivados de los colores de la tienda.
const tonos = ["var(--pri)", "var(--acc)", "var(--ale)", "#2f8f5b", "#7a4b9a", "#2a6b85"];
const tono = (s: string) => tonos[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % tonos.length];

export function Foto({ p, tam = "size-14", grande = false, icono = "size-8" }: { p: Producto; tam?: string; grande?: boolean; icono?: string }) {
  if (p.foto) return <img src={grande ? p.foto : p.foto_mini || p.foto} alt="" loading="lazy" className={`${tam} shrink-0 rounded-xl object-cover bg-suave`} />;
  const c = tono(p.categoria + p.marca);
  const Icono = /aceite|líquido|refrigerante|grasa|lata|galón|pintura|esmalte|aditivo|silicón|pega/i.test(p.nombre) ? IcLata : IcPieza;
  return (
    <span
      className={`${tam} shrink-0 rounded-xl grid place-items-center`}
      style={grande ? { background: `linear-gradient(160deg, ${c}, var(--pri))`, color: "#fff" } : { background: `color-mix(in oklab, ${c} 16%, transparent)`, color: c }}
    >
      <Icono className={grande ? "size-28" : icono} />
    </span>
  );
}
