import { useState } from "react";
import { backend } from "../data";
import { useApp } from "../ui/contexto";
import logoDemo from "../ui/logo-demo.svg";

export function Entrar() {
  const { setUsuario } = useApp();
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      setUsuario(await backend.entrar(email, clave));
    } catch {
      setError("Correo o clave incorrectos.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-dvh grid place-items-center p-4 bg-pri">
      <form onSubmit={enviar} className="tarjeta w-full max-w-sm space-y-4">
        <img src={logoDemo} alt="" className="size-16" />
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
        <p className="text-sm text-mute">La sesión queda guardada en este equipo. El dueño crea las cuentas en Ajustes.</p>
      </form>
    </div>
  );
}
