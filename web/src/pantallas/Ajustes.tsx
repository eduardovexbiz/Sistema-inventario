import { useEffect, useState } from "react";
import { backend } from "../data";
import { reiniciarDemo } from "../data/demo";
import type { NuevoUsuario, Rol, Tienda, Usuario } from "../data/tipos";
import { useApp } from "../ui/contexto";
import { IcBasura, IcMas } from "../ui/iconos";
import { aplicarPaleta, paletaDesdeLogo } from "../ui/paleta";
import { rolNombre } from "../App";

const sugeridas = [
  { nombre: "Grafito", color_primario: "#1d2127", color_acento: "#1f9e8f", color_alerta: "#d6405f" },
  { nombre: "Vino", color_primario: "#2b1b24", color_acento: "#c8873a", color_alerta: "#d4493f" },
  { nombre: "Bosque", color_primario: "#18251f", color_acento: "#5a8dee", color_alerta: "#e0573b" },
  { nombre: "Tinta", color_primario: "#191b2e", color_acento: "#e2a03f", color_alerta: "#e04f6a" },
];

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
      <input type="color" className="size-12 rounded-lg border border-linea bg-transparent" value={t[k]} onChange={(e) => { cambiar(k, e.target.value); previsualizar({ ...t, [k]: e.target.value }); }} />
      <span><b className="block text-sm">{nombre}</b><span className="text-xs text-mute num">{t[k]}</span></span>
    </label>
  );

  return (
    <div className="space-y-4">
      <form onSubmit={guardar} className="space-y-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-extrabold mr-auto">Ajustes</h1>
          <button className="boton-pri" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="tarjeta space-y-4">
            <h3 className="font-bold text-lg">Logo y colores</h3>
            <div className="flex items-center gap-4">
              <img src={vista} alt="" className="size-24 rounded-[18px] object-contain bg-suave p-2" />
              <label className="boton-suave">Cambiar logo<input type="file" accept="image/*" className="sr-only" onChange={(e) => elegirLogo(e.target.files?.[0])} /></label>
            </div>
            <p className="text-sm text-mute">Al subir un logo, los colores se calculan solos. También puedes elegir una paleta o ajustarlos a mano. El modo claro u oscuro se cambia en el menú, en cada equipo.</p>
            <div className="flex flex-wrap gap-2">
              {sugeridas.map(({ nombre, ...c }) => (
                <button type="button" key={nombre} className="chip !rounded-lg flex items-center gap-2" onClick={() => { setT((x) => ({ ...x, ...c })); previsualizar(c); }}>
                  <span className="flex">{[c.color_primario, c.color_acento, c.color_alerta].map((x) => <span key={x} className="size-4 rounded-full -ml-1 first:ml-0 border border-white/50" style={{ background: x }} />)}</span>
                  {nombre}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {color("color_primario", "Principal")}
              {color("color_acento", "Acento")}
              {color("color_alerta", "Alerta")}
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm font-semibold text-center">
              <span className="rounded-xl bg-pri text-sobre-pri py-3">Ventas</span>
              <span className="rounded-xl bg-acc text-sobre-acc py-3">Tickets</span>
              <span className="rounded-xl bg-ale text-sobre-ale py-3">Stock bajo</span>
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
        </div>
      </form>
      <div className="grid md:grid-cols-2 gap-3">
        <Usuarios />
        <AtributosYPlantillas />
      </div>
      {backend.modo === "demo" && (
        <button type="button" className="boton-suave" onClick={() => { reiniciarDemo(); location.reload(); }}>Reiniciar datos de ejemplo</button>
      )}
    </div>
  );
}

function Usuarios() {
  const { aviso, usuario } = useApp();
  const [lista, setLista] = useState<Usuario[]>([]);
  const [nuevo, setNuevo] = useState<NuevoUsuario | null>(null);
  const cargar = () => backend.usuarios().then(setLista, () => setLista([]));
  useEffect(() => { cargar(); }, []);

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    if (!nuevo) return;
    if (nuevo.clave.length < 8) return aviso("La clave debe tener al menos 8 caracteres");
    try {
      await backend.crearUsuario(nuevo);
      setNuevo(null);
      cargar();
      aviso("Cuenta creada");
    } catch (err) {
      aviso("No se pudo crear: " + (err instanceof Error ? err.message : err));
    }
  }

  return (
    <div className="tarjeta space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">Usuarios</h3>
        {!nuevo && <button className="boton-suave !min-h-9 !py-1 text-sm" onClick={() => setNuevo({ nombre: "", email: "", clave: "", rol: "cajero" })}><IcMas />Cuenta</button>}
      </div>
      <p className="text-sm text-mute"><b>Dueño</b> ve y cambia todo. <b>Encargado</b> edita productos y tasas. <b>Cajero</b> vende y consulta.</p>
      {nuevo && (
        <form onSubmit={crear} className="rounded-xl bg-suave p-3 grid sm:grid-cols-2 gap-2">
          <label className="space-y-1"><span className="etiqueta">Nombre</span><input required autoFocus className="campo" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} /></label>
          <label className="space-y-1"><span className="etiqueta">Rol</span>
            <select className="campo" value={nuevo.rol} onChange={(e) => setNuevo({ ...nuevo, rol: e.target.value as Rol })}>
              <option value="cajero">Cajero</option><option value="encargado">Encargado</option><option value="dueno">Dueño</option>
            </select>
          </label>
          <label className="space-y-1"><span className="etiqueta">Correo (usuario)</span><input required type="email" className="campo" value={nuevo.email} onChange={(e) => setNuevo({ ...nuevo, email: e.target.value })} /></label>
          <label className="space-y-1"><span className="etiqueta">Clave (8 o más)</span><input required minLength={8} className="campo" value={nuevo.clave} onChange={(e) => setNuevo({ ...nuevo, clave: e.target.value })} /></label>
          <div className="sm:col-span-2 flex gap-2 justify-end"><button type="button" className="boton-suave" onClick={() => setNuevo(null)}>Cancelar</button><button className="boton-pri">Crear cuenta</button></div>
        </form>
      )}
      <div className="divide-y divide-linea">
        {lista.map((u) => (
          <div key={u.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="min-w-0"><b className="block truncate">{u.nombre}{u.id === usuario?.id && " (tú)"}</b><span className="text-mute truncate block">{u.email}</span></span>
            <span className="rounded-md bg-suave px-2 py-0.5 font-semibold">{rolNombre[u.rol]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AtributosYPlantillas() {
  const { atributos, plantillas, recargar, aviso } = useApp();
  const [borrando, setBorrando] = useState<string | null>(null);

  async function borrarAtributo(id: string) {
    await backend.borrarAtributo(id);
    setBorrando(null);
    await recargar();
    aviso("Atributo eliminado");
  }

  return (
    <div className="tarjeta space-y-4">
      <div className="space-y-2">
        <h3 className="font-bold text-lg">Atributos</h3>
        <p className="text-sm text-mute">Borrar un atributo lo quita de todos los productos y plantillas. Para quitarlo de un solo producto, usa la × al editar ese producto.</p>
        <div className="flex flex-wrap gap-2">
          {atributos.map((a) => (
            <span key={a.id} className={`chip !rounded-lg flex items-center gap-1.5 ${borrando === a.id ? "!border-ale" : ""}`}>
              {a.nombre}
              {borrando === a.id ? (
                <><button className="text-ale underline" onClick={() => borrarAtributo(a.id)}>Borrar</button><button className="text-mute underline" onClick={() => setBorrando(null)}>No</button></>
              ) : (
                <button className="text-mute hover:text-ale" aria-label={`Borrar ${a.nombre}`} onClick={() => setBorrando(a.id)}><IcBasura className="size-4" /></button>
              )}
            </span>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="font-bold text-lg">Plantillas</h3>
        <p className="text-sm text-mute">Toca un atributo para sumarlo o quitarlo de la plantilla. Al crear un producto, eliges la plantilla y ya aparecen sus campos.</p>
        {plantillas.map((t) => (
          <div key={t.id} className="rounded-xl border border-linea p-3 space-y-2">
            <div className="flex items-center justify-between">
              <input className="font-semibold bg-transparent border-b border-transparent focus:border-acc outline-none min-w-0 flex-1 mr-2" defaultValue={t.nombre} aria-label="Nombre de la plantilla" onBlur={async (e) => { const n = e.target.value.trim(); if (n && n !== t.nombre) { await backend.guardarPlantilla({ ...t, nombre: n }); await recargar(); } }} />
              <button className="text-mute hover:text-ale" aria-label={`Borrar plantilla ${t.nombre}`} onClick={async () => { await backend.borrarPlantilla(t.id); await recargar(); aviso("Plantilla eliminada"); }}><IcBasura className="size-4" /></button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {atributos.map((a) => {
                const dentro = t.atributos.includes(a.id);
                return (
                  <button key={a.id} className={`rounded-md px-2 py-1 text-xs font-semibold border ${dentro ? "bg-pri text-sobre-pri border-pri" : "border-linea text-mute"}`} onClick={async () => {
                    await backend.guardarPlantilla({ ...t, atributos: dentro ? t.atributos.filter((x) => x !== a.id) : [...t.atributos, a.id] });
                    await recargar();
                  }}>{a.nombre}</button>
                );
              })}
            </div>
          </div>
        ))}
        <button className="boton-suave text-sm" onClick={async () => { await backend.guardarPlantilla({ id: "", nombre: `Plantilla ${plantillas.length + 1}`, atributos: [] }); await recargar(); }}><IcMas />Plantilla</button>
      </div>
    </div>
  );
}
