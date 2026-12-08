import { useEffect, useMemo, useState } from "react";
import { backend } from "../data";
import { bs, conIva, stockBajo, usd } from "../data/precios";
import type { Atributo, Producto, TipoAtributo } from "../data/tipos";
import { ir, useApp } from "../ui/contexto";
import { Foto } from "../ui/Foto";
import { IcAtras, IcCaja, IcCopiar, IcLapiz, IcX } from "../ui/iconos";
import { fechaCorta } from "./Productos";
import { TomarFoto } from "../ui/TomarFoto";

const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const vacio = (categoria: string): Producto => ({
  id: "", codigo: "", nombre: "", marca: "", categoria, precio_usd: 0, costo_usd: 0, aplica_iva: true,
  stock: 0, stock_min: 0, unidad: "und", foto: "", foto_mini: "", atributos: {}, vexbiz_categoria: "", activo: true, creado: "", ultimo_restock: "",
});

export function Ficha({ id, copiaDe }: { id?: string; copiaDe?: string }) {
  const app = useApp();
  const nuevo = id === "nuevo";
  const p = useMemo(() => {
    if (!nuevo) return app.productos.find((x) => x.id === id);
    const base = copiaDe && app.productos.find((x) => x.id === copiaDe);
    if (!base) return vacio(app.categorias[0]?.id ?? "");
    // Duplicar: se copian marca, categoría, precios y atributos; código y existencia quedan en blanco.
    return { ...base, id: "", codigo: "", nombre: base.nombre + " (copia)", stock: 0, foto: "", foto_mini: "", creado: "", ultimo_restock: "" };
  }, [id, copiaDe, nuevo, app.productos, app.categorias]);
  const [editando, setEditando] = useState(nuevo);

  useEffect(() => setEditando(nuevo), [id, copiaDe, nuevo]);

  if (!p) return <div className="tarjeta text-center">Producto no encontrado. <a className="underline" href="#/productos">Volver</a></div>;
  if (editando) return <Editor key={(id ?? "") + (copiaDe ?? "")} inicial={p} onListo={(g) => { setEditando(false); if (nuevo && g) ir("producto/" + g.id); }} />;
  return <Vista p={p} onEditar={() => setEditando(true)} />;
}

function Vista({ p, onEditar }: { p: Producto; onEditar(): void }) {
  const { tasas, tienda, categorias, atributos, puedeEditar, setCarrito, aviso, recargar } = useApp();

  async function cambiarFoto(f: File) {
    try {
      await backend.guardarProducto(p, f);
      await recargar();
      aviso("Foto guardada");
    } catch (err) {
      aviso("No se pudo guardar la foto: " + (err instanceof Error ? err.message : err));
    }
  }
  const ci = conIva(p, tienda.iva_pct);
  const filas: [string, number][] = p.aplica_iva ? [["Sin IVA", p.precio_usd], ["Con IVA", ci]] : [["Exento de IVA", p.precio_usd]];
  const cat = categorias.find((c) => c.id === p.categoria);
  const margen = p.costo_usd > 0 ? ((p.precio_usd - p.costo_usd) / p.precio_usd) * 100 : null;

  function vender() {
    if (p.stock <= 0) return aviso("Sin existencia");
    setCarrito((c) => {
      const l = c.find((x) => x.producto === p.id);
      if (l) return c.map((x) => (x === l ? { ...x, cantidad: Math.min(p.stock, x.cantidad + 1) } : x));
      return [...c, { producto: p.id, codigo: p.codigo, nombre: p.nombre, cantidad: 1, precio_usd: p.precio_usd, aplica_iva: p.aplica_iva }];
    });
    ir("caja");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <button className="boton-suave !pl-2 mr-auto" onClick={() => ir("productos")}><IcAtras />Productos</button>
        {puedeEditar && <button className="boton-suave" onClick={() => ir(`producto/nuevo/${p.id}`)}><IcCopiar />Duplicar</button>}
        {puedeEditar && <button className="boton-suave" onClick={onEditar}><IcLapiz />Editar</button>}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="tarjeta col-span-2 md:row-span-2">
          <div className="relative mb-4">
            <Foto p={p} tam="w-full aspect-[16/10]" grande />
            {puedeEditar && <div className="absolute right-3 bottom-3"><TomarFoto compacto onFoto={cambiarFoto} /></div>}
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold">{p.nombre}</h1>
          <p className="text-mute">{p.marca} · {cat?.nombre} · Código <span className="num">{p.codigo}</span></p>
        </div>
        <div className="tarjeta bg-pri text-sobre-pri border-0">
          <div className="text-sm opacity-85">{p.aplica_iva ? "Precio con IVA" : "Precio (exento)"}</div>
          <div className="cifra mt-1">{usd(ci)}</div>
          <div className="text-sm opacity-85 num">{p.aplica_iva ? `${usd(p.precio_usd)} sin IVA` : "No paga IVA"}</div>
        </div>
        <div className={`tarjeta border-0 ${stockBajo(p) ? "bg-ale text-sobre-ale" : "bg-acc text-sobre-acc"}`}>
          <div className="text-sm opacity-85">Existencia</div>
          <div className="cifra mt-1">{p.stock} <span className="text-lg">{p.unidad}</span></div>
          <div className="text-sm opacity-85">{stockBajo(p) ? `Por debajo del mínimo (${p.stock_min})` : `Mínimo ${p.stock_min}`}</div>
        </div>
        <div className="tarjeta col-span-2">
          <h3 className="font-bold text-lg">Precios en bolívares</h3>
          <table className="w-full mt-2 text-sm num">
            <thead><tr className="text-mute"><th /><th className="text-right font-medium">USD</th><th className="text-right font-medium">BCV</th><th className="text-right font-medium">Binance</th></tr></thead>
            <tbody>
              {filas.map(([n, v]) => (
                <tr key={n} className="border-t border-linea"><td className="py-2 font-semibold">{n}</td><td className="text-right">{usd(v)}</td><td className="text-right">{bs(v * tasas.bcv)}</td><td className="text-right">{bs(v * tasas.binance)}</td></tr>
              ))}
            </tbody>
          </table>
          {margen !== null && <p className="text-xs text-mute mt-2">Costo {usd(p.costo_usd)} · margen {margen.toFixed(0)}%</p>}
        </div>
        <div className="tarjeta col-span-2 md:col-span-4">
          <h3 className="font-bold text-lg">Atributos</h3>
          <dl className="mt-2 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 text-sm">
            {atributos.filter((a) => p.atributos[a.id]).map((a) => (
              <div key={a.id} className="flex justify-between gap-3 border-t border-linea py-2"><dt className="text-mute">{a.nombre}</dt><dd className="font-semibold text-right">{p.atributos[a.id]}</dd></div>
            ))}
            <div className="flex justify-between gap-3 border-t border-linea py-2"><dt className="text-mute">Categoría Vexbiz</dt><dd className="font-semibold text-right">{p.vexbiz_categoria || cat?.vexbiz || "Sin asignar"}</dd></div>
            <div className="flex justify-between gap-3 border-t border-linea py-2"><dt className="text-mute">Agregado</dt><dd className="font-semibold text-right">{fechaCorta(p.creado) || "—"}</dd></div>
            <div className="flex justify-between gap-3 border-t border-linea py-2"><dt className="text-mute">Último restock</dt><dd className="font-semibold text-right">{fechaCorta(p.ultimo_restock) || "Sin registrar"}</dd></div>
          </dl>
        </div>
        <button className="boton-acc col-span-2 md:col-span-4 !min-h-14 text-lg" onClick={vender}><IcCaja />Vender en caja</button>
      </div>
    </div>
  );
}

function Editor({ inicial, onListo }: { inicial: Producto; onListo(g?: Producto): void }) {
  const { categorias, atributos, plantillas, tienda, tasas, recargar, aviso } = useApp();
  const [p, setP] = useState(inicial);
  const [foto, setFoto] = useState<File>();
  const vistaFoto = useMemo(() => (foto ? URL.createObjectURL(foto) : ""), [foto]);
  const [guardando, setGuardando] = useState(false);
  const [nuevoAtr, setNuevoAtr] = useState<{ nombre: string; tipo: TipoAtributo; clave: boolean } | null>(null);
  const [nombrePlantilla, setNombrePlantilla] = useState<string | null>(null);
  // Atributos que se muestran en este producto: los que ya tienen valor, o los de la plantilla de su categoría.
  const [visibles, setVisibles] = useState<string[]>(() => {
    const conValor = Object.keys(inicial.atributos).filter((k) => inicial.atributos[k]);
    if (conValor.length) return conValor;
    const cat = categorias.find((c) => c.id === inicial.categoria)?.nombre ?? "";
    return plantillas.find((t) => cat && t.nombre.toLowerCase().startsWith(cat.toLowerCase().slice(0, 5)))?.atributos ?? [];
  });
  const cambiar = <K extends keyof Producto>(k: K, v: Producto[K]) => setP((x) => ({ ...x, [k]: v }));
  const num = (s: string) => parseFloat(s.replace(",", ".")) || 0;
  const mostrados = atributos.filter((a) => visibles.includes(a.id)).sort((a, b) => visibles.indexOf(a.id) - visibles.indexOf(b.id));
  const disponibles = atributos.filter((a) => !visibles.includes(a.id));

  function cambiarStock(v: number) {
    // Si la existencia sube, se anota el restock de hoy (se puede cambiar o borrar).
    setP((x) => ({ ...x, stock: v, ultimo_restock: inicial.id && v > inicial.stock ? hoy() : x.ultimo_restock }));
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);
    try {
      const atr = Object.fromEntries(Object.entries(p.atributos).filter(([k, v]) => visibles.includes(k) && v));
      const g = await backend.guardarProducto({ ...p, atributos: atr }, foto);
      await recargar();
      aviso("Producto guardado");
      onListo(g);
    } catch (err) {
      aviso("No se pudo guardar: " + (err instanceof Error ? err.message : err));
    } finally {
      setGuardando(false);
    }
  }

  async function crearAtributo() {
    if (!nuevoAtr?.nombre.trim()) return;
    const a = await backend.crearAtributo({ nombre: nuevoAtr.nombre.trim(), tipo: nuevoAtr.tipo, opciones: [], clave: nuevoAtr.clave, orden: atributos.length + 1 });
    await recargar();
    setVisibles((v) => [...v, a.id]);
    setNuevoAtr(null);
    aviso("Atributo creado");
  }

  async function guardarPlantilla() {
    if (!nombrePlantilla?.trim() || !visibles.length) return;
    await backend.guardarPlantilla({ id: "", nombre: nombrePlantilla.trim(), atributos: visibles });
    await recargar();
    setNombrePlantilla(null);
    aviso("Plantilla guardada");
  }

  const campoAtr = (a: Atributo) => {
    const v = p.atributos[a.id] ?? "";
    const poner = (val: string) => cambiar("atributos", { ...p.atributos, [a.id]: val });
    if (a.tipo === "lista") return (
      <select className="campo" value={v} onChange={(e) => poner(e.target.value)}>
        <option value="">—</option>
        {a.opciones.map((o) => <option key={o}>{o}</option>)}
      </select>
    );
    if (a.tipo === "si_no") return (
      <select className="campo" value={v} onChange={(e) => poner(e.target.value)}><option value="">—</option><option>Sí</option><option>No</option></select>
    );
    return <input className="campo" inputMode={a.tipo === "numero" ? "decimal" : undefined} value={v} onChange={(e) => poner(e.target.value)} />;
  };

  return (
    <form onSubmit={guardar} className="space-y-3">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-extrabold mr-auto">{inicial.id ? "Editar producto" : "Nuevo producto"}</h1>
        <button type="button" className="boton-suave" onClick={() => (inicial.id ? onListo() : history.back())}>Cancelar</button>
        <button className="boton-pri" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <div className="tarjeta grid sm:grid-cols-2 gap-3 content-start">
          <h3 className="sm:col-span-2 font-bold">Datos básicos</h3>
          <Campo t="Nombre" ancho><input required className="campo" value={p.nombre} onChange={(e) => cambiar("nombre", e.target.value)} /></Campo>
          <Campo t="Código de barras"><input required className="campo num" value={p.codigo} onChange={(e) => cambiar("codigo", e.target.value)} /></Campo>
          <Campo t="Marca"><input className="campo" value={p.marca} onChange={(e) => cambiar("marca", e.target.value)} /></Campo>
          <Campo t="Categoría">
            <select className="campo" value={p.categoria} onChange={(e) => cambiar("categoria", e.target.value)}>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </Campo>
          <Campo t="Categoría Vexbiz (opcional)"><input className="campo" placeholder={categorias.find((c) => c.id === p.categoria)?.vexbiz} value={p.vexbiz_categoria} onChange={(e) => cambiar("vexbiz_categoria", e.target.value)} /></Campo>
          <div className="sm:col-span-2 space-y-1">
            <span className="etiqueta">Foto</span>
            <div className="flex items-center gap-3 flex-wrap">
              {vistaFoto ? <img src={vistaFoto} alt="" className="size-20 rounded-xl object-cover" /> : <Foto p={p} tam="size-20" />}
              <TomarFoto onFoto={setFoto} />
            </div>
            <p className="text-xs text-mute">En el teléfono abre la cámara. La foto se reduce y se guarda en la PC de la tienda al tocar Guardar.</p>
          </div>
        </div>
        <div className="tarjeta grid grid-cols-2 gap-3 content-start">
          <h3 className="col-span-2 font-bold">Precio y existencia</h3>
          <Campo t="Precio USD sin IVA"><input className="campo num" inputMode="decimal" defaultValue={p.precio_usd || ""} onChange={(e) => cambiar("precio_usd", num(e.target.value))} /></Campo>
          <Campo t="Costo USD"><input className="campo num" inputMode="decimal" defaultValue={p.costo_usd || ""} onChange={(e) => cambiar("costo_usd", num(e.target.value))} /></Campo>
          <label className="col-span-2 flex items-center gap-2 font-semibold"><input type="checkbox" className="size-5 accent-[var(--acc)]" checked={p.aplica_iva} onChange={(e) => cambiar("aplica_iva", e.target.checked)} />Paga IVA ({tienda.iva_pct}%)</label>
          <p className="col-span-2 text-sm text-mute num">Venta: {usd(conIva(p, tienda.iva_pct))} · {bs(conIva(p, tienda.iva_pct) * tasas.bcv)} BCV · {bs(conIva(p, tienda.iva_pct) * tasas.binance)} Binance</p>
          <Campo t="Existencia"><input className="campo num" inputMode="numeric" defaultValue={p.stock} onChange={(e) => cambiarStock(num(e.target.value))} /></Campo>
          <Campo t="Mínimo"><input className="campo num" inputMode="numeric" defaultValue={p.stock_min} onChange={(e) => cambiar("stock_min", num(e.target.value))} /></Campo>
          <Campo t="Unidad"><input className="campo" value={p.unidad} onChange={(e) => cambiar("unidad", e.target.value)} /></Campo>
          <Campo t="Último restock (opcional)">
            <div className="flex gap-1">
              <input type="date" className="campo num" value={p.ultimo_restock} onChange={(e) => cambiar("ultimo_restock", e.target.value)} />
              {p.ultimo_restock && <button type="button" className="px-2 text-mute" aria-label="Borrar fecha" onClick={() => cambiar("ultimo_restock", "")}><IcX /></button>}
            </div>
          </Campo>
          <p className="col-span-2 text-xs text-mute">{inicial.creado ? `Agregado el ${fechaCorta(inicial.creado)}.` : "La fecha de agregado se pone sola al guardar."} Si subes la existencia, el restock se anota con la fecha de hoy.</p>
        </div>

        <div className="tarjeta md:col-span-2 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold mr-auto">Atributos</h3>
            <label className="flex items-center gap-2 text-sm"><span className="text-mute">Plantilla</span>
              <select className="campo !min-h-9 !py-1 !w-auto" value="" onChange={(e) => {
                const t = plantillas.find((x) => x.id === e.target.value);
                // Se cambian los campos vacíos por los de la plantilla; los que ya tienen valor se quedan.
                if (t) { setVisibles((v) => [...new Set([...v.filter((x) => p.atributos[x]), ...t.atributos])]); aviso(`Plantilla ${t.nombre} aplicada`); }
              }}>
                <option value="">Usar plantilla…</option>
                {plantillas.map((t) => <option key={t.id} value={t.id}>{t.nombre} ({t.atributos.length})</option>)}
              </select>
            </label>
            {visibles.length > 0 && nombrePlantilla === null && <button type="button" className="boton-suave !min-h-9 !py-1 text-sm" onClick={() => setNombrePlantilla("")}>Guardar como plantilla</button>}
          </div>

          {nombrePlantilla !== null && (
            <div className="rounded-xl bg-suave p-3 flex flex-wrap gap-2 items-end">
              <Campo t={`Nombre de la plantilla (${visibles.length} atributos)`}><input autoFocus className="campo" placeholder="Por ejemplo: Aceites" value={nombrePlantilla} onChange={(e) => setNombrePlantilla(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); guardarPlantilla(); } }} /></Campo>
              <button type="button" className="boton-pri" onClick={guardarPlantilla}>Guardar</button>
              <button type="button" className="boton-suave" onClick={() => setNombrePlantilla(null)}>Cancelar</button>
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {mostrados.map((a) => (
              <div key={a.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="etiqueta">{a.nombre}</span>
                  <button type="button" className="text-mute hover:text-ale p-0.5" title={`Quitar ${a.nombre} de este producto`} aria-label={`Quitar ${a.nombre}`} onClick={() => setVisibles((v) => v.filter((x) => x !== a.id))}><IcX className="size-4" /></button>
                </div>
                {campoAtr(a)}
              </div>
            ))}
            {!mostrados.length && <p className="text-sm text-mute sm:col-span-3">Este producto no tiene atributos. Usa una plantilla o agrega uno.</p>}
          </div>

          {nuevoAtr ? (
            <div className="rounded-xl bg-suave p-3 grid sm:grid-cols-[1fr_160px_auto_auto] gap-2 items-end">
              <Campo t="Nombre del atributo nuevo"><input autoFocus className="campo" value={nuevoAtr.nombre} onChange={(e) => setNuevoAtr({ ...nuevoAtr, nombre: e.target.value })} /></Campo>
              <Campo t="Tipo">
                <select className="campo" value={nuevoAtr.tipo} onChange={(e) => setNuevoAtr({ ...nuevoAtr, tipo: e.target.value as TipoAtributo })}>
                  <option value="texto">Texto</option><option value="numero">Número</option><option value="si_no">Sí o no</option>
                </select>
              </Campo>
              <label className="flex items-center gap-2 min-h-11 text-sm font-semibold"><input type="checkbox" checked={nuevoAtr.clave} onChange={(e) => setNuevoAtr({ ...nuevoAtr, clave: e.target.checked })} />Mostrar en lista</label>
              <div className="flex gap-2"><button type="button" className="boton-pri" onClick={crearAtributo}>Crear</button><button type="button" className="boton-suave" onClick={() => setNuevoAtr(null)}>Cancelar</button></div>
            </div>
          ) : (
            <select className="campo !w-auto" value="" onChange={(e) => {
              if (e.target.value === "__nuevo") setNuevoAtr({ nombre: "", tipo: "texto", clave: false });
              else if (e.target.value) setVisibles((v) => [...v, e.target.value]);
            }}>
              <option value="">+ Agregar atributo…</option>
              {disponibles.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              <option value="__nuevo">Crear atributo nuevo…</option>
            </select>
          )}
        </div>
      </div>
    </form>
  );
}

function Campo({ t, children, ancho }: { t: string; children: React.ReactNode; ancho?: boolean }) {
  return <label className={`block space-y-1 ${ancho ? "sm:col-span-2" : ""}`}><span className="etiqueta">{t}</span>{children}</label>;
}
