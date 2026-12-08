import { useEffect, useState } from "react";
import { backend } from "../data";
import type { Tienda } from "../data/tipos";
import { useApp } from "../ui/contexto";
import { aplicarPaleta } from "../ui/paleta";
import logoDemo from "../ui/logo-demo.svg";

export function Entrar() {
  const { setUsuario } = useApp();
  const [tienda, setTienda] = useState<Tienda>();
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    backend.tienda().then((t) => {
      setTienda(t);
      aplicarPaleta({ primario: t.color_primario, acento: t.color_acento, alerta: t.color_alerta });
    }, () => {});
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      setUsuario(await backend.entrar(email, clave));
      window.location.hash = "/inicio";
    } catch {
      setError("Correo o clave incorrectos.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-dvh grid place-items-center p-4 bg-pri">
      <form onSubmit={enviar} className="tarjeta w-full max-w-sm space-y-4">
        <div className="flex items-center gap-3">
          <img src={tienda?.logo || logoDemo} alt="" className="size-14 object-contain" />
          <div>
            <p className="font-titulo font-extrabold text-lg leading-tight">{tienda?.nombre ?? "Inventario"}</p>
            <p className="text-sm text-mute">{tienda?.lema}</p>
          </div>
        </div>
        <h1 className="text-2xl font-extrabold">Entrar</h1>
        <label className="block space-y-1">
          <span className="etiqueta">Correo</span>
          <input className="campo" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block space-y-1">
          <span className="etiqueta">Clave</span>
          <input className="campo" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} required />
        </label>
        {error && <p className="text-ale font-semibold">{error}</p>}
        <button className="boton-pri w-full" disabled={cargando}>{cargando ? "Entrando…" : "Entrar"}</button>
        <p className="text-sm text-mute">La sesión queda abierta en este equipo hasta que toques Salir. Cada teléfono o PC nuevo pide usuario y clave.</p>
        {backend.modo === "demo" && (
          <div className="rounded-xl bg-suave p-3 text-sm space-y-2">
            <b>Cuentas de prueba</b>
            <button type="button" className="block underline text-left" onClick={() => { setEmail("dueno@demo.local"); setClave("demo12345"); }}>Dueño: dueno@demo.local · demo12345</button>
            <button type="button" className="block underline text-left" onClick={() => { setEmail("caja@demo.local"); setClave("caja12345"); }}>Cajero: caja@demo.local · caja12345</button>
          </div>
        )}
      </form>
    </div>
  );
}
