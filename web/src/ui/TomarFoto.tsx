import { useRef, useState } from "react";
import { backend } from "../data";
import { reducirFoto } from "./fotos";

const ladoMax = backend.modo === "demo" ? 700 : 1200; // la demo guarda en el navegador, que tiene poco espacio

/**
 * Botones para tomar una foto con la cámara del teléfono o elegir una de la galería.
 * La foto se reduce aquí mismo y se entrega lista para subir al servidor de la tienda.
 */
export function TomarFoto({ onFoto, compacto = false }: { onFoto(f: File): void; compacto?: boolean }) {
  const camara = useRef<HTMLInputElement>(null);
  const galeria = useRef<HTMLInputElement>(null);
  const [procesando, setProcesando] = useState(false);

  async function elegido(f?: File) {
    if (!f) return;
    setProcesando(true);
    try {
      onFoto(await reducirFoto(f, ladoMax));
    } finally {
      setProcesando(false);
      if (camara.current) camara.current.value = "";
      if (galeria.current) galeria.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={compacto ? "boton bg-black/55 text-white backdrop-blur !min-h-10 text-sm" : "boton-acc"} disabled={procesando} onClick={() => camara.current?.click()}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></svg>
        {procesando ? "Procesando…" : "Tomar foto"}
      </button>
      {!compacto && <button type="button" className="boton-suave" disabled={procesando} onClick={() => galeria.current?.click()}>Elegir de la galería</button>}
      <input ref={camara} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={(e) => elegido(e.target.files?.[0])} />
      <input ref={galeria} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => elegido(e.target.files?.[0])} />
    </div>
  );
}
