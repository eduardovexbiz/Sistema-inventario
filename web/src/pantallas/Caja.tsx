import { useEffect, useMemo, useRef, useState } from "react";
import { backend } from "../data";
import { bs, totales, usd } from "../data/precios";
import type { MetodoPago, Producto, Venta } from "../data/tipos";
import { useApp } from "../ui/contexto";
import { Foto } from "../ui/Foto";
import { IcBuscar, IcCorreo, IcImprimir, IcMas, IcMenos, IcWhatsapp, IcX } from "../ui/iconos";

const metodos: { id: MetodoPago; nombre: string }[] = [
  { id: "efectivo_usd", nombre: "Efectivo $" },
  { id: "efectivo_bs", nombre: "Efectivo Bs" },
  { id: "pago_movil", nombre: "Pago móvil" },
  { id: "punto", nombre: "Punto de venta" },
  { id: "zelle", nombre: "Zelle" },
  { id: "binance", nombre: "Binance" },
];

const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Caja() {
  const { productos, carrito, setCarrito, tienda, tasas, aviso, recargar } = useApp();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [cobrando, setCobrando] = useState(false);
  const [venta, setVenta] = useState<Venta | null>(null);
  const buscador = useRef<HTMLInputElement>(null);
  const t = totales(carrito, tienda.iva_pct);

  const sugerencias = useMemo(() => {
    const w = normal(q).split(/\s+/).filter(Boolean);
    if (!w.length) return [];
    return productos.filter((p) => w.every((x) => normal(p.nombre + " " + p.codigo + " " + p.marca).includes(x))).slice(0, 8);
  }, [q, productos]);

  function agregar(p: Producto, n = 1) {
    const actual = carrito.find((l) => l.producto === p.id)?.cantidad ?? 0;
    if (actual + n > p.stock) return aviso(`Sin existencia suficiente (quedan ${p.stock})`);
    setCarrito((c) => {
      const l = c.find((x) => x.producto === p.id);
      if (l) return c.map((x) => (x === l ? { ...x, cantidad: x.cantidad + n } : x));
      return [...c, { producto: p.id, codigo: p.codigo, nombre: p.nombre, cantidad: n, precio_usd: p.precio_usd, aplica_iva: p.aplica_iva }];
    });
  }

  function cambiar(id: string, delta: number) {
    const p = productos.find((x) => x.id === id);
    if (delta > 0 && p) return agregar(p, delta);
    setCarrito((c) => c.map((x) => (x.producto === id ? { ...x, cantidad: x.cantidad + delta } : x)).filter((x) => x.cantidad > 0));
  }

  function enter() {
    const codigo = q.trim();
    if (!codigo) return;
    // El lector escribe el código y presiona Enter: si coincide exacto, se agrega directo.
    const exacto = productos.find((p) => p.codigo === codigo);
    const p = exacto ?? sugerencias[sel];
    if (!p) return aviso("Código no encontrado");
    agregar(p);
    setQ("");
    setSel(0);
  }

  // Atajos de teclado de la caja.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        buscador.current?.focus();
      } else if (e.key === "F2") {
        e.preventDefault();
        if (venta) return;
        if (carrito.length) setCobrando(true);
        else aviso("El ticket está vacío");
      } else if (e.key === "F8" && !cobrando && !venta) {
        e.preventDefault();
        setCarrito(() => []);
        aviso("Ticket vaciado");
      } else if (e.key === "Escape") {
        if (cobrando) setCobrando(false);
        else setQ("");
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [carrito.length, cobrando, venta, aviso, setCarrito]);

  useEffect(() => {
    if (!cobrando && !venta) buscador.current?.focus();
  }, [cobrando, venta]);

  async function confirmar(datos: { cliente: string; telefono: string; correo: string; metodo_pago: MetodoPago }) {
    try {
      const v = await backend.cobrar({ ...datos, items: carrito });
      setCobrando(false);
      setCarrito(() => []);
      setVenta(v);
      await recargar();
    } catch (err) {
      aviso(err instanceof Error ? err.message : String(err));
    }
  }

  if (venta) return <Nota venta={venta} onNueva={() => setVenta(null)} />;

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-4 items-start">
      <div className="space-y-3 min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-extrabold mr-auto">Caja</h1>
          <span className="hidden md:flex gap-3 text-sm text-mute"><span><span className="kbd">Ctrl K</span> buscar</span><span><span className="kbd">F2</span> cobrar</span><span><span className="kbd">F8</span> vaciar</span></span>
        </div>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute"><IcBuscar /></span>
          <input
            ref={buscador}
            className="campo pl-11 !min-h-14 text-lg"
            placeholder="Escanea o escribe código o nombre"
            value={q}
            autoComplete="off"
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); enter(); }
              else if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, sugerencias.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            }}
          />
          {sugerencias.length > 0 && !productos.some((p) => p.codigo === q.trim()) && (
            <div className="absolute z-10 mt-2 w-full tarjeta !p-1 shadow-xl">
              {sugerencias.map((p, i) => (
                <button key={p.id} onMouseDown={(e) => { e.preventDefault(); agregar(p); setQ(""); }} className={`w-full flex items-center gap-3 rounded-xl p-2 text-left ${i === sel ? "bg-suave" : ""}`}>
                  <Foto p={p} tam="size-10" />
                  <span className="min-w-0 flex-1"><b className="block truncate">{p.nombre}</b><span className="text-xs text-mute num">{p.codigo} · quedan {p.stock}</span></span>
                  <b className="num">{usd(p.precio_usd)}</b>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="tarjeta !p-0 overflow-hidden">
          {carrito.map((l) => {
            const p = productos.find((x) => x.id === l.producto);
            return (
              <div key={l.producto} className="flex items-center gap-3 p-3 border-b border-linea last:border-0">
                {p && <Foto p={p} tam="size-12" />}
                <span className="min-w-0 flex-1">
                  <b className="block leading-snug">{l.nombre}</b>
                  <span className="text-sm text-mute num">{usd(l.precio_usd)} c/u{p ? ` · quedan ${p.stock - l.cantidad}` : ""}</span>
                </span>
                <span className="flex items-center gap-1">
                  <button className="size-10 rounded-xl bg-suave grid place-items-center" aria-label="Quitar uno" onClick={() => cambiar(l.producto, -1)}><IcMenos /></button>
                  <b className="w-8 text-center num text-lg">{l.cantidad}</b>
                  <button className="size-10 rounded-xl bg-suave grid place-items-center" aria-label="Sumar uno" onClick={() => cambiar(l.producto, 1)}><IcMas /></button>
                </span>
                <b className="hidden sm:block w-20 text-right num">{usd(l.precio_usd * l.cantidad)}</b>
              </div>
            );
          })}
          {!carrito.length && <p className="p-8 text-center text-mute">Ticket vacío. Escanea un producto para empezar.</p>}
        </div>
        {backendDemo && (
          <p className="text-sm text-mute">Prueba: escribe <button className="underline num" onClick={() => { setQ("7591004"); buscador.current?.focus(); }}>7591004</button> y presiona Enter, como hace el lector.</p>
        )}
      </div>

      <div className="tarjeta lg:sticky lg:top-8 space-y-3">
        <div className="space-y-1.5 text-sm num">
          <div className="flex justify-between"><span className="text-mute">Subtotal</span><span>{usd(t.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-mute">IVA {tienda.iva_pct}%</span><span>{usd(t.iva)}</span></div>
        </div>
        <div className="rounded-xl bg-pri text-sobre-pri p-4">
          <div className="text-sm opacity-85">Total</div>
          <div className="cifra">{usd(t.total)}</div>
          <div className="mt-2 text-sm opacity-90 num">{bs(t.total * tasas.bcv)} BCV</div>
          <div className="text-sm opacity-90 num">{bs(t.total * tasas.binance)} Binance</div>
        </div>
        <button className="boton-acc w-full !min-h-14 text-lg" disabled={!carrito.length} onClick={() => setCobrando(true)}>Cobrar <span className="kbd">F2</span></button>
      </div>

      {cobrando && <Cobro total={t.total} onCancelar={() => setCobrando(false)} onConfirmar={confirmar} />}
    </div>
  );
}

const backendDemo = backend.modo === "demo";

function Cobro({ total, onCancelar, onConfirmar }: { total: number; onCancelar(): void; onConfirmar(d: { cliente: string; telefono: string; correo: string; metodo_pago: MetodoPago }): Promise<void> }) {
  const { tasas } = useApp();
  const [cliente, setCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [metodo, setMetodo] = useState<MetodoPago>("efectivo_usd");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.altKey && /^[1-6]$/.test(e.key)) setMetodo(metodos[+e.key - 1].id);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    await onConfirmar({ cliente: cliente.trim() || "Cliente de contado", telefono: telefono.trim(), correo: correo.trim(), metodo_pago: metodo });
    setEnviando(false);
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/50 grid place-items-end sm:place-items-center" onClick={onCancelar}>
      <form onSubmit={enviar} onClick={(e) => e.stopPropagation()} className="tarjeta w-full sm:max-w-lg !rounded-b-none sm:!rounded-[18px] space-y-3 max-h-dvh overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">Cobrar {usd(total)}</h2>
          <button type="button" className="p-2" aria-label="Cerrar" onClick={onCancelar}><IcX /></button>
        </div>
        <p className="text-sm text-mute num">{bs(total * tasas.bcv)} BCV · {bs(total * tasas.binance)} Binance</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {metodos.map((m, i) => (
            <button type="button" key={m.id} onClick={() => setMetodo(m.id)} className={`chip !rounded-xl !py-2.5 text-left ${metodo === m.id ? "chip-on" : ""}`}>
              <span className="opacity-60 text-xs mr-1">Alt {i + 1}</span>{m.nombre}
            </button>
          ))}
        </div>
        <label className="block space-y-1"><span className="etiqueta">Cliente</span><input autoFocus className="campo" placeholder="Cliente de contado" value={cliente} onChange={(e) => setCliente(e.target.value)} /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block space-y-1"><span className="etiqueta">WhatsApp</span><input className="campo" inputMode="tel" placeholder="0414…" value={telefono} onChange={(e) => setTelefono(e.target.value)} /></label>
          <label className="block space-y-1"><span className="etiqueta">Correo</span><input className="campo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} /></label>
        </div>
        <button className="boton-pri w-full !min-h-14 text-lg" disabled={enviando}>{enviando ? "Registrando…" : "Confirmar venta · Enter"}</button>
      </form>
    </div>
  );
}

function textoNota(v: Venta, tienda: { nombre: string; lema: string; rif: string; telefono: string; iva_pct: number }) {
  return [
    `${tienda.nombre} ${tienda.lema}`.trim(),
    tienda.rif && `RIF ${tienda.rif}`,
    `Nota de entrega #${v.numero}`,
    new Date(v.fecha).toLocaleString("es-VE"),
    `Cliente: ${v.cliente}`,
    "",
    ...v.items.map((l) => `${l.cantidad} x ${l.nombre}  ${usd(l.precio_usd * l.cantidad)}`),
    "",
    `Subtotal ${usd(v.subtotal_usd)}`,
    `IVA ${tienda.iva_pct}% ${usd(v.iva_usd)}`,
    `Total ${usd(v.total_usd)}`,
    `Bs BCV ${bs(v.total_usd * v.tasa_bcv)} (tasa ${v.tasa_bcv.toFixed(2)})`,
    "",
    "No es factura fiscal.",
  ].filter((x) => typeof x === "string").join("\n");
}

function Nota({ venta: v, onNueva }: { venta: Venta; onNueva(): void }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === "Escape") onNueva(); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onNueva]);

  return (
    <div className="max-w-lg mx-auto space-y-3">
      <Ticket venta={v} />
      <AccionesTicket venta={v} />
      <button className="no-imprimir boton-pri w-full !min-h-14 text-lg" onClick={onNueva}>Nueva venta · Enter</button>
    </div>
  );
}

export const nombreMetodo = (m: MetodoPago) => metodos.find((x) => x.id === m)?.nombre ?? m;

/** La nota de entrega de una venta, tal como se imprime o se envía. */
export function Ticket({ venta: v, plano = false }: { venta: Venta; plano?: boolean }) {
  const { tienda, logo } = useApp();
  return (
    <div className={`${plano ? "" : "tarjeta"} space-y-3`}>
      <div className="flex items-center gap-3">
        <img src={logo} alt="" className="size-14 object-contain" />
        <div>
          <h2 className="text-xl font-extrabold">{tienda.nombre}</h2>
          <p className="text-sm text-mute">{tienda.lema}{tienda.rif && ` · RIF ${tienda.rif}`}</p>
        </div>
      </div>
      <div className="flex justify-between gap-3 text-sm"><b>Nota de entrega #{v.numero}</b><span className="text-mute">{new Date(v.fecha).toLocaleString("es-VE")}</span></div>
      <p className="text-sm">Cliente: {v.cliente} · {nombreMetodo(v.metodo_pago)}{v.cajero_nombre && ` · Atendió ${v.cajero_nombre}`}</p>
      <table className="w-full text-sm num">
        <tbody>
          {v.items.map((l) => (
            <tr key={l.producto} className="border-t border-linea"><td className="py-1.5 pr-2">{l.cantidad} x {l.nombre}</td><td className="text-right whitespace-nowrap">{usd(l.precio_usd * l.cantidad)}</td></tr>
          ))}
          <tr className="border-t border-linea text-mute"><td className="py-1">Subtotal</td><td className="text-right">{usd(v.subtotal_usd)}</td></tr>
          <tr className="text-mute"><td className="py-1">IVA {tienda.iva_pct}%</td><td className="text-right">{usd(v.iva_usd)}</td></tr>
          <tr className="text-lg font-bold"><td className="py-1">Total</td><td className="text-right">{usd(v.total_usd)}</td></tr>
          <tr className="text-mute"><td>Bs a tasa BCV {v.tasa_bcv.toFixed(2)}</td><td className="text-right">{bs(v.total_usd * v.tasa_bcv)}</td></tr>
        </tbody>
      </table>
      <p className="text-xs text-mute">No es factura fiscal.</p>
    </div>
  );
}

export function AccionesTicket({ venta: v }: { venta: Venta }) {
  const { tienda } = useApp();
  const texto = textoNota(v, tienda);
  const tel = v.telefono.replace(/\D/g, "").replace(/^0/, "58");
  return (
    <div className="no-imprimir grid grid-cols-3 gap-2">
      <a className="boton bg-[#25d366] text-[#0b2e17]" target="_blank" rel="noreferrer" href={`https://wa.me/${tel}?text=${encodeURIComponent(texto)}`}><IcWhatsapp />WhatsApp</a>
      <a className="boton-suave" href={`mailto:${v.correo}?subject=${encodeURIComponent(`Nota de entrega #${v.numero} · ${tienda.nombre}`)}&body=${encodeURIComponent(texto)}`}><IcCorreo />Correo</a>
      <button className="boton-suave" onClick={() => print()}><IcImprimir />Imprimir</button>
    </div>
  );
}
