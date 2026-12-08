import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { backend } from "../data";
import type { Atributo, Categoria, LineaVenta, Plantilla, Producto, Tasas, Tienda, Usuario } from "../data/tipos";
import { aplicarPaleta } from "./paleta";
import logoDemo from "./logo-demo.svg";

interface App {
  usuario: Usuario | null;
  setUsuario(u: Usuario | null): void;
  tienda: Tienda;
  logo: string;
  tasas: Tasas;
  categorias: Categoria[];
  atributos: Atributo[];
  plantillas: Plantilla[];
  productos: Producto[];
  carrito: LineaVenta[];
  setCarrito(fn: (c: LineaVenta[]) => LineaVenta[]): void;
  recargar(): Promise<void>;
  aviso(texto: string): void;
  puedeEditar: boolean;
  salir(): void;
}

const Ctx = createContext<App | null>(null);
export const useApp = () => useContext(Ctx)!;

export function ProveedorApp({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(backend.usuario());
  const [datos, setDatos] = useState<Pick<App, "tienda" | "tasas" | "categorias" | "atributos" | "plantillas" | "productos"> | null>(null);
  const [error, setError] = useState("");
  const [carrito, setCarrito] = useState<LineaVenta[]>([]);
  const [textoAviso, setTextoAviso] = useState("");

  const recargar = useCallback(async () => {
    try {
      const [tienda, tasas, categorias, atributos, plantillas, productos] = await Promise.all([
        backend.tienda(), backend.tasas(), backend.categorias(), backend.atributos(), backend.plantillas(), backend.productos(),
      ]);
      setDatos({ tienda, tasas, categorias, atributos, plantillas, productos });
      aplicarPaleta({ primario: tienda.color_primario, acento: tienda.color_acento, alerta: tienda.color_alerta });
      document.title = `${tienda.nombre} · Inventario`;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    if (usuario) recargar();
  }, [usuario, recargar]);

  const aviso = useCallback((t: string) => {
    setTextoAviso(t);
    window.clearTimeout((aviso as unknown as { t: number }).t);
    (aviso as unknown as { t: number }).t = window.setTimeout(() => setTextoAviso(""), 2400);
  }, []);

  const valor = useMemo<App | null>(
    () =>
      datos && {
        ...datos,
        usuario,
        setUsuario,
        logo: datos.tienda.logo || logoDemo,
        carrito,
        setCarrito,
        recargar,
        aviso,
        puedeEditar: usuario?.rol === "dueno" || usuario?.rol === "encargado",
        salir: () => {
          backend.salir();
          setCarrito([]);
          setUsuario(null);
          window.location.hash = "/inicio";
        },
      },
    [datos, usuario, carrito, recargar, aviso],
  );

  if (!usuario) return <Ctx.Provider value={{ setUsuario } as App}>{children}</Ctx.Provider>;
  if (error) return <div className="p-8 text-center">No se pudo conectar con el servidor: {error}</div>;
  if (!valor) return <div className="p-8 text-center text-mute">Cargando…</div>;
  return (
    <Ctx.Provider value={valor}>
      {children}
      <div
        role="status"
        className={`no-imprimir fixed left-1/2 bottom-24 md:bottom-8 z-50 -translate-x-1/2 rounded-xl bg-tinta px-4 py-2.5 text-fondo font-semibold shadow-lg transition ${textoAviso ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        {textoAviso}
      </div>
    </Ctx.Provider>
  );
}

/** Ruta actual a partir del hash, por ejemplo #/producto/abc → ["producto", "abc"]. */
export function useRuta() {
  const leer = () => (window.location.hash.replace(/^#\/?/, "") || "inicio").split("/");
  const [ruta, setRuta] = useState(leer);
  useEffect(() => {
    const f = () => setRuta(leer());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return ruta;
}

export const ir = (ruta: string) => {
  window.location.hash = "/" + ruta;
  window.scrollTo(0, 0);
};

export type Tema = "auto" | "claro" | "oscuro";

const leerTema = (): Tema => {
  try {
    return (localStorage.getItem("tema") as Tema) || "auto";
  } catch {
    return "auto";
  }
};

export function aplicarTema(t: Tema) {
  if (t === "auto") delete document.documentElement.dataset.tema;
  else document.documentElement.dataset.tema = t;
}
aplicarTema(leerTema());

/** Modo claro, oscuro o automático (según el equipo). Se recuerda en cada equipo. */
export function useTema() {
  const [tema, setTema] = useState<Tema>(leerTema);
  const cambiar = (t: Tema) => {
    setTema(t);
    aplicarTema(t);
    try {
      localStorage.setItem("tema", t);
    } catch {
      /* nada */
    }
  };
  return [tema, cambiar] as const;
}
