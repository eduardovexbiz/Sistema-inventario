import { useEffect, useMemo, useState } from "react";
import { backend } from "../data";
import { bs, conIva, stockBajo, usd } from "../data/precios";
import type { Producto } from "../data/tipos";
import { ir, useApp } from "../ui/contexto";
import { Foto } from "../ui/Foto";
import { IcBuscar, IcCuadricula, IcFiltro, IcLista, IcMas } from "../ui/iconos";

const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const ordenes = {
  nombre: "Nombre (A a Z)",
  vendidos: "Más vendidos (30 días)",
  precio_alto: "Precio más alto",
  precio_bajo: "Precio más bajo",
  recientes: "Agregados recientemente",
  restock: "Último restock",
  stock_bajo: "Menos existencia",
  stock_alto: "Más existencia",
} as const;
type Orden = keyof typeof ordenes;

interface Filtros {
  orden: Orden;
  marca: string;
  existencia: "todas" | "con" | "sin" | "bajo";
  min: string;
  max: string;
  atributo: string;
  valor: string;
}
const sinFiltros: Filtros = { orden: "nombre", marca: "", existencia: "todas", min: "", max: "", atributo: "", valor: "" };

const recordar = <T,>(k: string, v?: T): T | undefined => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null") ?? undefined;
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* nada */
  }
  return v;
};

export function Productos({ filtro }: { filtro?: string }) {
  const { productos, categorias, atributos, tasas, tienda, puedeEditar } = useApp();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("todas");
  const [f, setF] = useState<Filtros>(() => ({ ...sinFiltros, ...(recordar<Filtros>("filtros-productos") ?? {}), ...(filtro === "bajo" ? { existencia: "bajo" as const } : {}) }));
  const [panel, setPanel] = useState(false);
  const [vista, setVista] = useState<"cuadricula" | "lista">(() => recordar("vista-productos") ?? "lista");
  const [vendidos, setVendidos] = useState<Map<string, number>>(new Map());
  const claves = atributos.filter((a) => a.clave);
  const nombreCat = (id: string) => categorias.find((c) => c.id === id)?.nombre ?? "";

  useEffect(() => {
    const desde = new Date();
    desde.setDate(desde.getDate() - 30);
    backend.ventasEntre(desde, new Date(Date.now() + 60000)).then((vs) => {
      const m = new Map<string, number>();
      for (const v of vs) for (const l of v.items) m.set(l.producto, (m.get(l.producto) ?? 0) + l.cantidad);
      setVendidos(m);
    });
  }, []);

  const poner = (cambios: Partial<Filtros>) => setF((x) => recordar("filtros-productos", { ...x, ...cambios })!);
  const marcas = useMemo(() => [...new Set(productos.map((p) => p.marca).filter(Boolean))].sort(), [productos]);
  const valores = useMemo(
    () => (f.atributo ? [...new Set(productos.map((p) => p.atributos[f.atributo]).filter(Boolean))].sort() : []),
    [productos, f.atributo],
  );

  const lista = useMemo(() => {
    const palabras = normal(q).split(/\s+/).filter(Boolean);
    const min = parseFloat(f.min.replace(",", ".")), max = parseFloat(f.max.replace(",", "."));
    const r = productos.filter((p) => {
      if (cat !== "todas" && p.categoria !== cat) return false;
      if (f.marca && p.marca !== f.marca) return false;
      if (f.existencia === "con" && p.stock <= 0) return false;
      if (f.existencia === "sin" && p.stock > 0) return false;
      if (f.existencia === "bajo" && !stockBajo(p)) return false;
      if (min >= 0 && p.precio_usd < min) return false;
      if (max >= 0 && p.precio_usd > max) return false;
      if (f.atributo && f.valor && p.atributos[f.atributo] !== f.valor) return false;
      const texto = normal([p.nombre, p.codigo, p.marca, ...Object.values(p.atributos)].join(" "));
      return palabras.every((w) => texto.includes(w));
    });
    const por: Record<Orden, (a: Producto, b: Producto) => number> = {
      nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
      vendidos: (a, b) => (vendidos.get(b.id) ?? 0) - (vendidos.get(a.id) ?? 0),
      precio_alto: (a, b) => b.precio_usd - a.precio_usd,
      precio_bajo: (a, b) => a.precio_usd - b.precio_usd,
      recientes: (a, b) => b.creado.localeCompare(a.creado),
      restock: (a, b) => (b.ultimo_restock || "").localeCompare(a.ultimo_restock || ""),
      stock_bajo: (a, b) => a.stock - b.stock,
      stock_alto: (a, b) => b.stock - a.stock,
    };
    return r.sort(por[f.orden]);
  }, [productos, q, cat, f, vendidos]);

  const activos = [
    f.marca && `Marca: ${f.marca}`,
    f.existencia !== "todas" && { con: "Con existencia", sin: "Sin existencia", bajo: "Stock bajo" }[f.existencia],
    (f.min || f.max) && `Precio ${f.min ? "desde $" + f.min : ""} ${f.max ? "hasta $" + f.max : ""}`.trim(),
    f.atributo && f.valor && `${atributos.find((a) => a.id === f.atributo)?.nombre}: ${f.valor}`,
  ].filter(Boolean) as string[];

  const cambiarVista = (v: "cuadricula" | "lista") => setVista(recordar("vista-productos", v)!);
  const detalle = (p: Producto) => f.orden === "vendidos" ? `${vendidos.get(p.id) ?? 0} vendidos` : f.orden === "recientes" ? `Agregado ${fechaCorta(p.creado)}` : f.orden === "restock" ? (p.ultimo_restock ? `Restock ${fechaCorta(p.ultimo_restock)}` : "Sin restock") : "";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-3xl font-extrabold mr-auto">Productos</h1>
        <div className="flex rounded-xl border border-linea bg-tarjeta p-1" role="group" aria-label="Vista">
          <button aria-pressed={vista === "lista"} onClick={() => cambiarVista("lista")} className={`rounded-lg p-2 ${vista === "lista" ? "bg-pri text-sobre-pri" : ""}`} title="Lista"><IcLista /></button>
          <button aria-pressed={vista === "cuadricula"} onClick={() => cambiarVista("cuadricula")} className={`rounded-lg p-2 ${vista === "cuadricula" ? "bg-pri text-sobre-pri" : ""}`} title="Cuadrícula"><IcCuadricula /></button>
        </div>
        {puedeEditar && <button className="boton-acc" onClick={() => ir("producto/nuevo")}><IcMas />Nuevo</button>}
      </div>

      <div className="flex gap-2">
        <label className="relative block flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute"><IcBuscar /></span>
          <input className="campo pl-11" placeholder="Buscar por nombre, código, marca o atributo" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="campo !w-auto hidden sm:block" value={f.orden} onChange={(e) => poner({ orden: e.target.value as Orden })} aria-label="Ordenar">
          {Object.entries(ordenes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className={`boton ${panel || activos.length ? "bg-pri text-sobre-pri" : "bg-suave"}`} onClick={() => setPanel(!panel)} aria-expanded={panel}>
          <IcFiltro />Filtros{activos.length > 0 && <span className="rounded-full bg-acc text-sobre-acc px-1.5 text-xs num">{activos.length}</span>}
        </button>
      </div>

      {panel && (
        <div className="tarjeta grid grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="space-y-1 col-span-2 sm:hidden"><span className="etiqueta">Ordenar por</span>
            <select className="campo" value={f.orden} onChange={(e) => poner({ orden: e.target.value as Orden })}>
              {Object.entries(ordenes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="space-y-1"><span className="etiqueta">Marca</span>
            <select className="campo" value={f.marca} onChange={(e) => poner({ marca: e.target.value })}>
              <option value="">Todas</option>
              {marcas.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="space-y-1"><span className="etiqueta">Existencia</span>
            <select className="campo" value={f.existencia} onChange={(e) => poner({ existencia: e.target.value as Filtros["existencia"] })}>
              <option value="todas">Todas</option><option value="con">Con existencia</option><option value="bajo">Stock bajo</option><option value="sin">Agotados</option>
            </select>
          </label>
          <div className="space-y-1 col-span-2 lg:col-span-1"><span className="etiqueta">Precio en USD</span>
            <div className="flex gap-2"><input className="campo num" inputMode="decimal" placeholder="Desde" value={f.min} onChange={(e) => poner({ min: e.target.value })} /><input className="campo num" inputMode="decimal" placeholder="Hasta" value={f.max} onChange={(e) => poner({ max: e.target.value })} /></div>
          </div>
          <div className="space-y-1 col-span-2 lg:col-span-1"><span className="etiqueta">Por atributo</span>
            <div className="flex gap-2">
              <select className="campo" value={f.atributo} onChange={(e) => poner({ atributo: e.target.value, valor: "" })}>
                <option value="">Ninguno</option>
                {atributos.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              </select>
              {f.atributo && (
                <select className="campo" value={f.valor} onChange={(e) => poner({ valor: e.target.value })}>
                  <option value="">Todos</option>
                  {valores.map((v) => <option key={v}>{v}</option>)}
                </select>
              )}
            </div>
          </div>
          <div className="col-span-2 lg:col-span-4 flex justify-end"><button className="boton-suave" onClick={() => poner({ ...sinFiltros, orden: f.orden })}>Quitar filtros</button></div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {[{ id: "todas", nombre: "Todas" }, ...categorias].map((c) => (
          <button key={c.id} className={`chip ${cat === c.id ? "chip-on" : ""}`} onClick={() => setCat(c.id)}>{c.nombre}</button>
        ))}
      </div>

      <p className="text-sm text-mute">
        {lista.length} de {productos.length} productos · {ordenes[f.orden]}
        {activos.map((a) => <span key={a} className="ml-2 rounded-md bg-suave px-2 py-0.5 text-tinta">{a}</span>)}
      </p>

      {vista === "lista" ? (
        <div className="tarjeta !p-0 overflow-hidden">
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
                  {detalle(p) && <span className="text-marca font-semibold">{detalle(p)}</span>}
                </span>
              </span>
              <span className="md:hidden text-right text-sm leading-tight num">
                <b className="block text-base">{usd(p.precio_usd)}</b>
                <span className="block text-mute">{bs(p.precio_usd * tasas.bcv)}</span>
                <span className="block text-mute">{bs(conIva(p, tienda.iva_pct) * tasas.bcv)} c/IVA</span>
                <span className={`inline-block mt-0.5 rounded-md px-2 text-xs font-semibold ${stockBajo(p) ? "bg-ale text-sobre-ale" : "bg-suave"}`}>{p.stock} {p.unidad}</span>
              </span>
              <b className="hidden md:block text-right num">{usd(p.precio_usd)}</b>
              <span className="hidden md:block text-right num">{bs(p.precio_usd * tasas.bcv)}</span>
              <span className="hidden md:block text-right num">{bs(conIva(p, tienda.iva_pct) * tasas.bcv)}</span>
              <span className="hidden md:block text-right"><span className={`rounded-md px-2.5 py-0.5 text-sm font-semibold num ${stockBajo(p) ? "bg-ale text-sobre-ale" : "bg-suave"}`}>{p.stock}</span></span>
            </button>
          ))}
          {!lista.length && <p className="p-6 text-center text-mute">No hay productos con esos filtros.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {lista.map((p) => (
            <button key={p.id} onClick={() => ir("producto/" + p.id)} className="tarjeta !p-3 text-left flex flex-col gap-2 hover:border-acc">
              <Foto p={p} tam="w-full aspect-[4/3]" icono="size-16" />
              <span className="text-xs text-mute">{nombreCat(p.categoria)} · {p.marca}</span>
              <b className="leading-snug line-clamp-2">{p.nombre}</b>
              {detalle(p) && <span className="text-xs text-marca font-semibold">{detalle(p)}</span>}
              <span className="mt-auto flex items-end justify-between gap-2">
                <span className="num leading-tight">
                  <b className="text-lg">{usd(p.precio_usd)}</b>
                  <span className="block text-xs text-mute">{bs(conIva(p, tienda.iva_pct) * tasas.bcv)} c/IVA</span>
                </span>
                <span className={`rounded-md px-2 py-0.5 text-xs font-semibold num ${stockBajo(p) ? "bg-ale text-sobre-ale" : "bg-suave"}`}>{p.stock}</span>
              </span>
            </button>
          ))}
          {!lista.length && <p className="col-span-full p-6 text-center text-mute">No hay productos con esos filtros.</p>}
        </div>
      )}
    </div>
  );
}

export function fechaCorta(f: string) {
  if (!f) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(f) ? new Date(f + "T12:00:00") : new Date(f);
  return d.toLocaleDateString("es-VE", { day: "numeric", month: "short", year: "numeric" });
}
