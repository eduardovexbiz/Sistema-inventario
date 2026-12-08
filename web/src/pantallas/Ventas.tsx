import { useEffect, useMemo, useState } from "react";
import { backend } from "../data";
import { bs, usd } from "../data/precios";
import type { Venta } from "../data/tipos";
import { ir, useApp } from "../ui/contexto";
import { IcAtras } from "../ui/iconos";
import { AccionesTicket, nombreMetodo, Ticket } from "./Caja";

const aTexto = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const deTexto = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + "T00:00:00") : (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })());

/** Ventas de un día: total arriba y cada venta con su ticket abajo. */
export function Ventas({ dia }: { dia?: string }) {
  const { tasas, tienda } = useApp();
  const fecha = deTexto(dia);
  const clave = aTexto(fecha);
  const esHoy = clave === aTexto(new Date());
  const [ventas, setVentas] = useState<Venta[] | null>(null);
  const [abierta, setAbierta] = useState<string | null>(null);

  useEffect(() => {
    setVentas(null);
    const hasta = new Date(fecha);
    hasta.setDate(hasta.getDate() + 1);
    backend.ventasEntre(fecha, hasta).then((v) => setVentas(v.reverse()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  const r = useMemo(() => {
    const vs = ventas ?? [];
    const total = vs.reduce((a, v) => a + v.total_usd, 0);
    const porMetodo = new Map<string, number>();
    for (const v of vs) porMetodo.set(v.metodo_pago, (porMetodo.get(v.metodo_pago) ?? 0) + v.total_usd);
    const unidades = vs.reduce((a, v) => a + v.items.reduce((b, l) => b + l.cantidad, 0), 0);
    return {
      total,
      iva: vs.reduce((a, v) => a + v.iva_usd, 0),
      bsBcv: vs.reduce((a, v) => a + v.total_usd * v.tasa_bcv, 0),
      promedio: vs.length ? total / vs.length : 0,
      unidades,
      porMetodo: [...porMetodo.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [ventas]);

  const mover = (dias: number) => {
    const d = new Date(fecha);
    d.setDate(d.getDate() + dias);
    ir("ventas/" + aTexto(d));
  };
  const maxMetodo = Math.max(1, ...r.porMetodo.map(([, v]) => v));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <h1 className="text-3xl font-extrabold mr-auto">Ventas</h1>
        <button className="boton-suave !px-3" onClick={() => mover(-1)} aria-label="Día anterior"><IcAtras /></button>
        <input type="date" className="campo !w-auto num" value={clave} max={aTexto(new Date())} onChange={(e) => e.target.value && ir("ventas/" + e.target.value)} />
        <button className="boton-suave !px-3" onClick={() => mover(1)} disabled={esHoy} aria-label="Día siguiente"><IcAtras className="size-5 rotate-180" /></button>
        {!esHoy && <button className="boton-suave" onClick={() => ir("ventas")}>Hoy</button>}
      </div>
      <p className="text-mute first-letter:uppercase -mt-2">{fecha.toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="tarjeta col-span-2 bg-pri text-sobre-pri border-0">
          <div className="text-sm opacity-85">{esHoy ? "Vendido hoy" : "Vendido ese día"}</div>
          <div className="cifra mt-1">{usd(r.total)}</div>
          <div className="text-sm opacity-85 num">{bs(r.bsBcv)} a la tasa BCV de cada venta</div>
          <div className="text-sm opacity-85 num">IVA {usd(r.iva)}</div>
        </div>
        <div className="tarjeta bg-acc text-sobre-acc border-0">
          <div className="text-sm opacity-85">Tickets</div>
          <div className="cifra mt-1">{ventas?.length ?? "…"}</div>
          <div className="text-sm opacity-85 num">{r.unidades} unidades</div>
        </div>
        <div className="tarjeta">
          <div className="text-sm text-mute">Ticket promedio</div>
          <div className="cifra mt-1">{usd(r.promedio)}</div>
          <div className="text-sm text-mute num">{bs(r.promedio * tasas.bcv)}</div>
        </div>
        <div className="tarjeta col-span-2 md:col-span-4">
          <h3 className="font-bold text-lg">Por método de pago</h3>
          <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5">
            {r.porMetodo.map(([m, v]) => (
              <div key={m}>
                <div className="flex justify-between text-sm"><span>{nombreMetodo(m as Venta["metodo_pago"])}</span><b className="num">{usd(v)}</b></div>
                <div className="h-2 rounded-full bg-suave mt-1"><div className="h-full rounded-full bg-acc" style={{ width: `${(v / maxMetodo) * 100}%` }} /></div>
              </div>
            ))}
            {!r.porMetodo.length && <p className="text-sm text-mute">Sin ventas.</p>}
          </div>
        </div>
      </div>

      <div className="tarjeta !p-0 overflow-hidden">
        <div className="hidden sm:grid grid-cols-[80px_80px_1fr_140px_100px] gap-3 px-4 py-2 text-xs text-mute border-b border-linea">
          <span>Ticket</span><span>Hora</span><span>Productos</span><span>Pago</span><span className="text-right">Total</span>
        </div>
        {ventas === null && <p className="p-6 text-center text-mute">Cargando…</p>}
        {ventas?.length === 0 && <p className="p-6 text-center text-mute">No hubo ventas este día.</p>}
        {ventas?.map((v) => (
          <div key={v.id} className="border-b border-linea last:border-0">
            <button className="w-full text-left grid grid-cols-[1fr_auto] sm:grid-cols-[80px_80px_1fr_140px_100px] gap-x-3 gap-y-0.5 items-center px-4 py-3 hover:bg-suave" onClick={() => setAbierta(abierta === v.id ? null : v.id)} aria-expanded={abierta === v.id}>
              <b className="num">#{v.numero}</b>
              <span className="text-sm text-mute num sm:order-none order-first hidden sm:block">{new Date(v.fecha).toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit" })}</span>
              <span className="min-w-0 col-span-2 sm:col-span-1 text-sm">
                <span className="block truncate">{v.items.map((l) => `${l.cantidad} x ${l.nombre}`).join(", ")}</span>
                <span className="text-xs text-mute">{v.cliente}{v.cajero_nombre && ` · ${v.cajero_nombre}`}<span className="sm:hidden"> · {new Date(v.fecha).toLocaleTimeString("es-VE", { hour: "numeric", minute: "2-digit" })} · {nombreMetodo(v.metodo_pago)}</span></span>
              </span>
              <span className="hidden sm:block text-sm">{nombreMetodo(v.metodo_pago)}</span>
              <b className="text-right num row-start-1 col-start-2 sm:row-auto sm:col-auto">{usd(v.total_usd)}</b>
            </button>
            {abierta === v.id && (
              <div className="bg-fondo p-3 sm:p-4 space-y-3">
                <div className="tarjeta max-w-lg mx-auto"><Ticket venta={v} plano /></div>
                <div className="max-w-lg mx-auto"><AccionesTicket venta={v} /></div>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-mute">IVA calculado al {tienda.iva_pct}%. Toca una venta para ver su ticket.</p>
    </div>
  );
}
