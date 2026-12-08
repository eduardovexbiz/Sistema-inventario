import { ProveedorApp, useApp, useRuta } from "./ui/contexto";
import { IcAjustes, IcCaja, IcInicio, IcProductos } from "./ui/iconos";
import { Inicio } from "./pantallas/Inicio";
import { Productos } from "./pantallas/Productos";
import { Ficha } from "./pantallas/Ficha";
import { Caja } from "./pantallas/Caja";
import { Ajustes } from "./pantallas/Ajustes";
import { Entrar } from "./pantallas/Entrar";
import { backend } from "./data";

export function App() {
  return (
    <ProveedorApp>
      <Raiz />
    </ProveedorApp>
  );
}

function Raiz() {
  const app = useApp();
  if (!app.usuario) return <Entrar />;
  return <Marco />;
}

const secciones = [
  { id: "inicio", nombre: "Inicio", Icono: IcInicio },
  { id: "productos", nombre: "Productos", Icono: IcProductos },
  { id: "caja", nombre: "Caja", Icono: IcCaja },
  { id: "ajustes", nombre: "Ajustes", Icono: IcAjustes, soloDueno: true },
];

function Marco() {
  const { tienda, logo, tasas, usuario, carrito } = useApp();
  const [seccion, param] = useRuta();
  const activa = seccion === "producto" ? "productos" : seccion;
  const visibles = secciones.filter((s) => !s.soloDueno || usuario?.rol === "dueno");
  const enCarrito = carrito.reduce((a, l) => a + l.cantidad, 0);

  let pantalla;
  if (seccion === "productos") pantalla = <Productos filtro={param} />;
  else if (seccion === "producto") pantalla = <Ficha id={param} />;
  else if (seccion === "caja") pantalla = <Caja />;
  else if (seccion === "ajustes" && usuario?.rol === "dueno") pantalla = <Ajustes />;
  else pantalla = <Inicio />;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      {/* Barra lateral en computadora */}
      <aside className="no-imprimir hidden md:flex flex-col gap-1 bg-pri text-sobre-pri p-4 sticky top-0 h-dvh">
        <a href="#/inicio" className="flex items-center gap-3 mb-6">
          <img src={logo} alt="" className="size-12 rounded-2xl object-contain bg-white/10" />
          <span>
            <span className="block font-titulo font-extrabold text-lg leading-none">{tienda.nombre}</span>
            <span className="block text-sm opacity-80">{tienda.lema}</span>
          </span>
        </a>
        {visibles.map(({ id, nombre, Icono }) => (
          <a key={id} href={`#/${id}`} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold ${activa === id ? "bg-acc text-sobre-acc" : "hover:bg-white/10"}`}>
            <Icono />
            {nombre}
            {id === "caja" && enCarrito > 0 && <span className="ml-auto rounded-full bg-ale text-sobre-ale px-2 text-sm num">{enCarrito}</span>}
          </a>
        ))}
        <div className="mt-auto text-sm opacity-85 space-y-1">
          <div className="num">BCV {tasas.bcv.toFixed(2)} · Binance {tasas.binance.toFixed(2)}</div>
          <div>{usuario?.nombre} · {rolNombre[usuario!.rol]}</div>
          {backend.modo === "servidor" && (
            <button className="underline" onClick={() => { backend.salir(); location.reload(); }}>Salir</button>
          )}
        </div>
      </aside>

      <div className="min-w-0 pb-24 md:pb-8">
        {/* Encabezado en teléfono */}
        <header className="no-imprimir md:hidden sticky top-0 z-20 bg-pri text-sobre-pri px-4 py-3 flex items-center gap-3">
          <img src={logo} alt="" className="size-10 rounded-xl object-contain bg-white/10" />
          <span className="min-w-0">
            <span className="block font-titulo font-extrabold leading-none truncate">{tienda.nombre}</span>
            <span className="block text-xs opacity-80 truncate">{tienda.lema}</span>
          </span>
          <span className="ml-auto text-right text-xs leading-tight opacity-90 num">BCV {tasas.bcv.toFixed(2)}<br />Binance {tasas.binance.toFixed(2)}</span>
        </header>
        <main className="mx-auto max-w-6xl p-4 md:p-8">{pantalla}</main>
      </div>

      {/* Pestañas en teléfono */}
      <nav className="no-imprimir md:hidden fixed inset-x-0 bottom-0 z-30 grid bg-tarjeta border-t border-linea pb-[env(safe-area-inset-bottom)]" style={{ gridTemplateColumns: `repeat(${visibles.length}, 1fr)` }}>
        {visibles.map(({ id, nombre, Icono }) => (
          <a key={id} href={`#/${id}`} className={`relative flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold ${activa === id ? "text-pri" : "text-mute"}`}>
            <Icono />
            {nombre}
            {id === "caja" && enCarrito > 0 && <span className="absolute top-1 left-1/2 ml-2 rounded-full bg-ale text-sobre-ale px-1.5 text-[11px] num">{enCarrito}</span>}
          </a>
        ))}
      </nav>
    </div>
  );
}

export const rolNombre = { dueno: "Dueño", encargado: "Encargado", cajero: "Cajero" } as const;
