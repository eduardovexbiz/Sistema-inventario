import { useEffect, useMemo, useState } from "react";
import { backend } from "../data";
import { bs, stockBajo, usd } from "../data/precios";
import type { Venta } from "../data/tipos";
import { ir, useApp } from "../ui/contexto";
import { IcCaja } from "../ui/iconos";

const saludo = () => {
  const h = new Date().getHours();
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
};

export function Inicio() {
  const { usuario, productos, tasas, tienda, puedeEditar, recargar, aviso } = useApp();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [editTasas, setEditTasas] = useState(false);
  const [bcv, setBcv] = useState(String(tasas.bcv));
  const [bin, setBin] = useState(String(tasas.binance));

  useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    d.setHours(0, 0, 0, 0);
    backend.ventasEntre(d, new Date(Date.now() + 60000)).then(setVentas);
  }, []);

  const r = useMemo(() => {
    const hoy = new Date().toDateString();
    const deHoy = ventas.filter((v) => new Date(v.fecha).toDateString() === hoy);
    const porDia = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const total = ventas.filter((v) => new Date(v.fecha).toDateString() === d.toDateString()).reduce((a, v) => a + v.total_usd, 0);
      const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      return { dia: d.toLocaleDateString("es-VE", { weekday: "short" }).replace(".", ""), total, clave };
    });
    const unidades = new Map<string, { nombre: string; n: number }>();
    for (const v of ventas) for (const l of v.items) {
      const u = unidades.get(l.producto) ?? { nombre: l.nombre, n: 0 };
      u.n += l.cantidad;
      unidades.set(l.producto, u);
    }
    const top = [...unidades.values()].sort((a, b) => b.n - a.n).slice(0, 5);
    return {
      totalHoy: deHoy.reduce((a, v) => a + v.total_usd, 0),
      tickets: deHoy.length,
      semana: ventas.reduce((a, v) => a + v.total_usd, 0),
      porDia,
      top,
      ultimas: [...ventas].reverse().slice(0, 5),
    };
  }, [ventas]);

  const bajos = productos.filter(stockBajo);
  const maxDia = Math.max(1, ...r.porDia.map((d) => d.total));
  const maxTop = Math.max(1, ...r.top.map((t) => t.n));
  const ejemplo = 10 * (1 + tienda.iva_pct / 100);

  async function guardarTasas(e: React.FormEvent) {
    e.preventDefault();
    const b = parseFloat(bcv.replace(",", ".")), n = parseFloat(bin.replace(",", "."));
    if (!(b > 0 && n > 0)) return aviso("Escribe tasas válidas");
    await backend.guardarTasas({ bcv: b, binance: n });
    await recargar();
    setEditTasas(false);
    aviso("Tasas actualizadas");
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold">{saludo()}, {usuario?.nombre}</h1>
        <p className="text-mute first-letter:uppercase">{new Date().toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long" })}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <a href="#/ventas" className="tarjeta col-span-2 bg-pri text-sobre-pri border-0 hover:brightness-110">
          <div className="text-sm opacity-85">Ventas de hoy</div>
          <div className="cifra mt-1">{usd(r.totalHoy)}</div>
          <div className="text-sm opacity-85 num">{bs(r.totalHoy * tasas.bcv)} a tasa BCV · <span className="underline">Ver detalle</span></div>
        </a>
        <a href="#/ventas" className="tarjeta bg-acc text-sobre-acc border-0 hover:brightness-110">
          <div className="text-sm opacity-85">Tickets hoy</div>
          <div className="cifra mt-1">{r.tickets}</div>
          <div className="text-sm opacity-85"><span className="underline">Ver tickets</span> · {usd(r.semana)} en 7 días</div>
        </a>
        <button onClick={() => ir("productos/bajo")} className="tarjeta bg-ale text-sobre-ale border-0 text-left">
          <div className="text-sm opacity-85">Stock bajo</div>
          <div className="cifra mt-1">{bajos.length}</div>
          <div className="text-sm opacity-85 underline">Ver lista</div>
        </button>

        <a href="#/caja" className="tarjeta col-span-2 md:col-span-4 bg-suave border-0 flex items-center gap-4">
          <span className="size-12 rounded-xl bg-pri text-sobre-pri grid place-items-center"><IcCaja /></span>
          <span>
            <span className="block font-titulo font-bold text-xl">Abrir caja</span>
            <span className="text-mute text-sm">Escanea y cobra. Atajos <span className="kbd">F2</span> cobrar, <span className="kbd">Ctrl K</span> buscar</span>
          </span>
        </a>

        <div className="tarjeta col-span-2">
          <h3 className="text-lg font-bold">Ventas de la semana</h3>
          <div className="mt-4 flex items-end gap-2 h-36">
            {r.porDia.map((d, i) => (
              <a key={i} href={`#/ventas/${d.clave}`} className="flex-1 flex flex-col items-center gap-1 h-full justify-end hover:opacity-80" title={`${usd(d.total)}. Ver ventas de ese día`}>
                <span className="text-[11px] text-mute num">{d.total ? Math.round(d.total) : ""}</span>
                <div className={`w-full rounded-t-lg ${i === 6 ? "bg-acc" : "bg-pri"}`} style={{ height: `${(d.total / maxDia) * 100}%`, minHeight: 3 }} />
                <span className="text-xs text-mute">{d.dia}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="tarjeta col-span-2">
          <h3 className="text-lg font-bold">Más vendidos en 7 días</h3>
          <div className="mt-3 space-y-2.5">
            {r.top.map((t) => (
              <div key={t.nombre}>
                <div className="flex justify-between gap-3 text-sm"><span className="truncate">{t.nombre}</span><b className="num">{t.n} und</b></div>
                <div className="h-2 rounded-full bg-suave mt-1"><div className="h-full rounded-full bg-acc" style={{ width: `${(t.n / maxTop) * 100}%` }} /></div>
              </div>
            ))}
            {!r.top.length && <p className="text-mute text-sm">Aún no hay ventas.</p>}
          </div>
        </div>

        <div className="tarjeta col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold">Tasas del día</h3>
            {puedeEditar && !editTasas && <button className="boton-suave !min-h-9 !py-1 text-sm" onClick={() => setEditTasas(true)}>Actualizar</button>}
          </div>
          {editTasas ? (
            <form onSubmit={guardarTasas} className="mt-3 grid grid-cols-2 gap-3">
              <label className="space-y-1"><span className="etiqueta">BCV (Bs por $)</span><input autoFocus inputMode="decimal" className="campo num" value={bcv} onChange={(e) => setBcv(e.target.value)} /></label>
              <label className="space-y-1"><span className="etiqueta">Binance (Bs por $)</span><input inputMode="decimal" className="campo num" value={bin} onChange={(e) => setBin(e.target.value)} /></label>
              <button className="boton-pri">Guardar</button>
              <button type="button" className="boton-suave" onClick={() => setEditTasas(false)}>Cancelar</button>
            </form>
          ) : (
            <table className="w-full mt-2 text-sm num">
              <thead><tr className="text-mute"><th className="text-left font-medium py-1"></th><th className="text-right font-medium">Bs por $</th><th className="text-right font-medium">$10 con IVA</th></tr></thead>
              <tbody>
                <tr className="border-t border-linea"><td className="py-2 font-semibold">BCV</td><td className="text-right">{tasas.bcv.toFixed(2)}</td><td className="text-right">{bs(ejemplo * tasas.bcv)}</td></tr>
                <tr className="border-t border-linea"><td className="py-2 font-semibold">Binance</td><td className="text-right">{tasas.binance.toFixed(2)}</td><td className="text-right">{bs(ejemplo * tasas.binance)}</td></tr>
              </tbody>
            </table>
          )}
        </div>

        <div className="tarjeta col-span-2">
          <div className="flex items-center justify-between"><h3 className="text-lg font-bold">Últimas ventas</h3><a href="#/ventas" className="text-sm underline">Ver todas</a></div>
          <div className="mt-2 divide-y divide-linea">
            {r.ultimas.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="min-w-0"><b>#{v.numero}</b> <span className="text-mute">{new Date(v.fecha).toLocaleString("es-VE", { weekday: "short", hour: "numeric", minute: "2-digit" })}</span><span className="block text-mute truncate">{v.items.map((l) => l.nombre).join(", ")}</span></span>
                <b className="num whitespace-nowrap">{usd(v.total_usd)}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
