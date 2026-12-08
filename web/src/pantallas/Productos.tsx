import { useMemo, useState } from "react";
import { bs, conIva, stockBajo, usd } from "../data/precios";
import { ir, useApp } from "../ui/contexto";
import { Foto } from "../ui/Foto";
import { IcBuscar, IcCuadricula, IcLista, IcMas } from "../ui/iconos";

const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Productos({ filtro }: { filtro?: string }) {
  const { productos, categorias, atributos, tasas, tienda, puedeEditar } = useApp();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(filtro === "bajo" ? "bajo" : "todas");
  const [vista, setVista] = useState<"cuadricula" | "lista">(() => {
    try {
      return (localStorage.getItem("vista-productos") as "lista") || "lista";
    } catch {
      return "lista";
    }
  });
  const claves = atributos.filter((a) => a.clave);
  const nombreCat = (id: string) => categorias.find((c) => c.id === id)?.nombre ?? "";

  const lista = useMemo(() => {
    const palabras = normal(q).split(/\s+/).filter(Boolean);
    return productos.filter((p) => {
      if (cat === "bajo" ? !stockBajo(p) : cat !== "todas" && p.categoria !== cat) return false;
      const texto = normal([p.nombre, p.codigo, p.marca, ...Object.values(p.atributos)].join(" "));
      return palabras.every((w) => texto.includes(w));
    });
  }, [productos, q, cat]);

  const cambiarVista = (v: "cuadricula" | "lista") => {
    setVista(v);
    try {
      localStorage.setItem("vista-productos", v);
    } catch {
      /* nada */
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-3xl font-extrabold mr-auto">Productos</h1>
        <div className="flex rounded-2xl border border-linea bg-tarjeta p-1" role="group" aria-label="Vista">
          <button aria-pressed={vista === "lista"} onClick={() => cambiarVista("lista")} className={`rounded-xl p-2 ${vista === "lista" ? "bg-pri text-sobre-pri" : ""}`} title="Lista"><IcLista /></button>
          <button aria-pressed={vista === "cuadricula"} onClick={() => cambiarVista("cuadricula")} className={`rounded-xl p-2 ${vista === "cuadricula" ? "bg-pri text-sobre-pri" : ""}`} title="Cuadrícula"><IcCuadricula /></button>
        </div>
        {puedeEditar && <button className="boton-acc" onClick={() => ir("producto/nuevo")}><IcMas />Nuevo</button>}
      </div>

      <label className="relative block">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute"><IcBuscar /></span>
        <input className="campo pl-11" placeholder="Buscar por nombre, código, marca o atributo" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {[{ id: "todas", nombre: "Todas" }, { id: "bajo", nombre: "Stock bajo" }, ...categorias].map((c) => (
          <button key={c.id} className={`chip ${cat === c.id ? "chip-on" : ""}`} onClick={() => setCat(c.id)}>{c.nombre}</button>
        ))}
      </div>

      <p className="text-sm text-mute">{lista.length} de {productos.length} productos</p>

      {vista === "lista" ? (
        <div className="tarjeta !p-0 overflow-hidden">
          {/* Encabezado solo en pantallas anchas */}
          <div className="hidden md:grid grid-cols-[56px_1fr_90px_120px_130px_80px] gap-3 px-4 py-2 text-xs text-mute border-b border-linea">
            <span /><span>Producto</span><span className="text-right">USD</span><span className="text-right">Bs BCV</span><span className="text-right">Bs BCV con IVA</span><span className="text-right">Stock</span>
          </div>
          {lista.map((p) => (
            <button key={p.id} onClick={() => ir("producto/" + p.id)} className="w-full text-left grid grid-cols-[48px_1fr_auto] md:grid-cols-[56px_1fr_90px_120px_130px_80px] gap-3 items-center px-3 md:px-4 py-2.5 border-b border-linea last:border-0 hover:bg-suave">
              <Foto p={p} tam="size-12 md:size-14" />
              <span className="min-w-0">
                <b className="block leading-snug">{p.nombre}</b>
                <span className="flex flex-wrap gap-x-2 text-xs text-mute">
                  <span>{p.marca} · {p.codigo}</span>
                  {claves.map((a) => p.atributos[a.id] && <span key={a.id}>{a.nombre}: <span className="text-tinta">{p.atributos[a.id]}</span></span>)}
                </span>
              </span>
              {/* En teléfono: precios apilados, sin scroll lateral */}
              <span className="md:hidden text-right text-sm leading-tight num">
                <b className="block text-base">{usd(p.precio_usd)}</b>
                <span className="block text-mute">{bs(p.precio_usd * tasas.bcv)}</span>
                <span className="block text-mute">{bs(conIva(p, tienda.iva_pct) * tasas.bcv)} c/IVA</span>
                <span className={`inline-block mt-0.5 rounded-full px-2 text-xs font-semibold ${stockBajo(p) ? "bg-ale text-sobre-ale" : "bg-suave"}`}>{p.stock} {p.unidad}</span>
              </span>
              <b className="hidden md:block text-right num">{usd(p.precio_usd)}</b>
              <span className="hidden md:block text-right num">{bs(p.precio_usd * tasas.bcv)}</span>
              <span className="hidden md:block text-right num">{bs(conIva(p, tienda.iva_pct) * tasas.bcv)}</span>
              <span className="hidden md:block text-right"><span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold num ${stockBajo(p) ? "bg-ale text-sobre-ale" : "bg-suave"}`}>{p.stock}</span></span>
            </button>
          ))}
          {!lista.length && <p className="p-6 text-center text-mute">No hay productos con ese filtro.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {lista.map((p) => (
            <button key={p.id} onClick={() => ir("producto/" + p.id)} className="tarjeta !p-3 text-left flex flex-col gap-2 hover:border-pri">
              <Foto p={p} tam="w-full aspect-[4/3]" icono="size-16" />
              <span className="text-xs text-mute">{nombreCat(p.categoria)} · {p.marca}</span>
              <b className="leading-snug line-clamp-2">{p.nombre}</b>
              <span className="mt-auto flex items-end justify-between gap-2">
                <span className="num leading-tight">
                  <b className="text-lg">{usd(p.precio_usd)}</b>
                  <span className="block text-xs text-mute">{bs(conIva(p, tienda.iva_pct) * tasas.bcv)} c/IVA</span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold num ${stockBajo(p) ? "bg-ale text-sobre-ale" : "bg-suave"}`}>{p.stock}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
