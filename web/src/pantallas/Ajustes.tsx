import { useState } from "react";
import { backend } from "../data";
import type { Tienda } from "../data/tipos";
import { useApp } from "../ui/contexto";
import { aplicarPaleta, paletaDesdeLogo } from "../ui/paleta";

export function Ajustes() {
  const { tienda, logo, recargar, aviso } = useApp();
  const [t, setT] = useState<Tienda>(tienda);
  const [archivo, setArchivo] = useState<File>();
  const [vista, setVista] = useState(logo);
  const [guardando, setGuardando] = useState(false);
  const cambiar = <K extends keyof Tienda>(k: K, v: Tienda[K]) => setT((x) => ({ ...x, [k]: v }));

  function previsualizar(c: Pick<Tienda, "color_primario" | "color_acento" | "color_alerta">) {
    aplicarPaleta({ primario: c.color_primario, acento: c.color_acento, alerta: c.color_alerta });
  }

  async function elegirLogo(f?: File) {
    if (!f) return;
    setArchivo(f);
    const url = URL.createObjectURL(f);
    setVista(url);
    try {
      const p = await paletaDesdeLogo(url);
      const c = { color_primario: p.primario, color_acento: p.acento, color_alerta: p.alerta };
      setT((x) => ({ ...x, ...c }));
      previsualizar(c);
      aviso("Colores tomados del logo");
    } catch {
      aviso("No se pudieron leer los colores del logo");
    }
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);
    try {
      await backend.guardarTienda(t, archivo);
      await recargar();
      aviso("Ajustes guardados");
    } finally {
      setGuardando(false);
    }
  }

  const color = (k: "color_primario" | "color_acento" | "color_alerta", nombre: string) => (
    <label className="flex items-center gap-3">
      <input type="color" className="size-12 rounded-xl border border-linea bg-transparent" value={t[k]} onChange={(e) => { cambiar(k, e.target.value); previsualizar({ ...t, [k]: e.target.value }); }} />
      <span><b className="block text-sm">{nombre}</b><span className="text-xs text-mute num">{t[k]}</span></span>
    </label>
  );

  return (
    <form onSubmit={guardar} className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-3xl font-extrabold mr-auto">Ajustes</h1>
        <button className="boton-pri" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <div className="tarjeta space-y-4">
          <h3 className="font-bold text-lg">Logo y colores</h3>
          <div className="flex items-center gap-4">
            <img src={vista} alt="" className="size-24 rounded-3xl object-contain bg-suave p-2" />
            <label className="boton-suave">Cambiar logo<input type="file" accept="image/*" className="sr-only" onChange={(e) => elegirLogo(e.target.files?.[0])} /></label>
          </div>
          <p className="text-sm text-mute">Al subir un logo, los colores de toda la app se calculan solos. Puedes ajustarlos a mano.</p>
          <div className="grid sm:grid-cols-3 gap-3">
            {color("color_primario", "Principal")}
            {color("color_acento", "Acento")}
            {color("color_alerta", "Alerta")}
          </div>
          <div className="grid grid-cols-3 gap-2 text-sm font-semibold text-center">
            <span className="rounded-2xl bg-pri text-sobre-pri py-3">Ventas</span>
            <span className="rounded-2xl bg-acc text-sobre-acc py-3">Tickets</span>
            <span className="rounded-2xl bg-ale text-sobre-ale py-3">Stock bajo</span>
          </div>
        </div>
        <div className="tarjeta grid sm:grid-cols-2 gap-3 content-start">
          <h3 className="sm:col-span-2 font-bold text-lg">Datos de la tienda</h3>
          <label className="space-y-1"><span className="etiqueta">Nombre</span><input className="campo" value={t.nombre} onChange={(e) => cambiar("nombre", e.target.value)} /></label>
          <label className="space-y-1"><span className="etiqueta">Lema o rubro</span><input className="campo" value={t.lema} onChange={(e) => cambiar("lema", e.target.value)} /></label>
          <label className="space-y-1"><span className="etiqueta">RIF</span><input className="campo" value={t.rif} onChange={(e) => cambiar("rif", e.target.value)} /></label>
          <label className="space-y-1"><span className="etiqueta">Teléfono</span><input className="campo" value={t.telefono} onChange={(e) => cambiar("telefono", e.target.value)} /></label>
          <label className="space-y-1 sm:col-span-2"><span className="etiqueta">Dirección</span><input className="campo" value={t.direccion} onChange={(e) => cambiar("direccion", e.target.value)} /></label>
          <label className="space-y-1"><span className="etiqueta">IVA %</span><input className="campo num" inputMode="decimal" value={t.iva_pct} onChange={(e) => cambiar("iva_pct", parseFloat(e.target.value) || 0)} /></label>
        </div>
        <div className="tarjeta md:col-span-2 space-y-2">
          <h3 className="font-bold text-lg">Usuarios</h3>
          <p className="text-sm text-mute">Roles: <b>Dueño</b> ve y cambia todo; <b>Encargado</b> edita productos y tasas; <b>Cajero</b> vende y consulta. La gestión de cuentas desde esta pantalla llega en la Fase 1; por ahora se crean en el panel de PocketBase.</p>
          {backend.modo === "demo" && (
            <button type="button" className="boton-suave" onClick={() => { backend.salir(); location.reload(); }}>Reiniciar datos de ejemplo</button>
          )}
        </div>
      </div>
    </form>
  );
}
