import { ProveedorApp, useApp, useRuta, useTema, type Tema } from "./ui/contexto";
import { IcAjustes, IcAuto, IcCaja, IcInicio, IcLuna, IcProductos, IcSalir, IcSol, IcVentas } from "./ui/iconos";
import { Inicio } from "./pantallas/Inicio";
import { Productos } from "./pantallas/Productos";
import { Ficha } from "./pantallas/Ficha";
import { Caja } from "./pantallas/Caja";
import { Ventas } from "./pantallas/Ventas";
import { Ajustes } from "./pantallas/Ajustes";
import { Entrar } from "./pantallas/Entrar";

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
  { id: "ventas", nombre: "Ventas", Icono: IcVentas },
  { id: "ajustes", nombre: "Ajustes", Icono: IcAjustes, soloDueno: true },
];

const temas: { id: Tema; nombre: string; Icono: typeof IcSol }[] = [
  { id: "auto", nombre: "Automático", Icono: IcAuto },
  { id: "claro", nombre: "Claro", Icono: IcSol },
  { id: "oscuro", nombre: "Oscuro", Icono: IcLuna },
];

function BotonTema({ className = "" }: { className?: string }) {
  const [tema, setTema] = useTema();
  const i = temas.findIndex((t) => t.id === tema);
  const { Icono, nombre } = temas[i];
  const sig = temas[(i + 1) % temas.length];
  return (
    <button className={`flex items-center gap-2 ${className}`} onClick={() => setTema(sig.id)} title={`Modo ${nombre.toLowerCase()}. Cambiar a ${sig.nombre.toLowerCase()}`}>
      <Icono />
      <span className="text-sm">{nombre}</span>
    </button>
  );
}

function Marco() {
  const { tienda, logo, tasas, usuario, carrito, salir } = useApp();
  const [seccion, param, extra] = useRuta();
  const activa = seccion === "producto" ? "productos" : seccion;
  const visibles = secciones.filter((s) => !s.soloDueno || usuario?.rol === "dueno");
  const enCarrito = carrito.reduce((a, l) => a + l.cantidad, 0);

  let pantalla;
  if (seccion === "productos") pantalla = <Productos filtro={param} />;
  else if (seccion === "producto") pantalla = <Ficha id={param} copiaDe={extra} />;
  else if (seccion === "caja") pantalla = <Caja />;
  else if (seccion === "ventas") pantalla = <Ventas dia={param} />;
  else if (seccion === "ajustes" && usuario?.rol === "dueno") pantalla = <Ajustes />;
  else pantalla = <Inicio />;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      {/* Barra lateral en computadora */}
      <aside className="no-imprimir hidden md:flex flex-col gap-1 bg-pri text-sobre-pri p-4 sticky top-0 h-dvh">
        <a href="#/inicio" className="flex items-center gap-3 mb-6">
          <img src={logo} alt="" className="size-12 rounded-xl object-contain bg-white/10" />
          <span>
            <span className="block font-titulo font-extrabold text-lg leading-none">{tienda.nombre}</span>
            <span className="block text-sm opacity-80">{tienda.lema}</span>
          </span>
        </a>
        {visibles.map(({ id, nombre, Icono }) => (
          <a key={id} href={`#/${id}`} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold ${activa === id ? "bg-acc text-sobre-acc" : "hover:bg-white/10"}`}>
            <Icono />
            {nombre}
            {id === "caja" && enCarrito > 0 && <span className="ml-auto rounded-full bg-ale text-sobre-ale px-2 text-sm num">{enCarrito}</span>}
          </a>
        ))}
        <div className="mt-auto text-sm space-y-3">
          <div className="opacity-85 num">BCV {tasas.bcv.toFixed(2)} · Binance {tasas.binance.toFixed(2)}</div>
          <BotonTema className="opacity-85 hover:opacity-100" />
          <div className="flex items-center gap-2 border-t border-white/15 pt-3">
            <span className="min-w-0 mr-auto"><b className="block truncate">{usuario?.nombre}</b><span className="opacity-75">{rolNombre[usuario!.rol]}</span></span>
            <button className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-white/10" onClick={salir} title="Cerrar sesión"><IcSalir />Salir</button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 pb-24 md:pb-8">
        {/* Encabezado en teléfono */}
        <header className="no-imprimir md:hidden sticky top-0 z-20 bg-pri text-sobre-pri px-4 py-2.5 flex items-center gap-3">
          <img src={logo} alt="" className="size-10 rounded-lg object-contain bg-white/10" />
          <span className="min-w-0">
            <span className="block font-titulo font-extrabold leading-none truncate">{tienda.nombre}</span>
            <span className="block text-xs opacity-80 truncate num">BCV {tasas.bcv.toFixed(2)} · Binance {tasas.binance.toFixed(2)}</span>
          </span>
          <details className="ml-auto relative">
            <summary className="list-none cursor-pointer rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold">{usuario?.nombre}</summary>
            <div className="absolute right-0 mt-2 w-52 tarjeta !p-2 text-tinta shadow-xl space-y-1">
              <p className="px-2 py-1 text-sm text-mute">{usuario?.email}<br />{rolNombre[usuario!.rol]}</p>
              <BotonTema className="w-full rounded-lg px-2 py-2 hover:bg-suave" />
              <button className="w-full flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-suave text-sm" onClick={salir}><IcSalir />Cerrar sesión</button>
            </div>
          </details>
        </header>
        <main className="mx-auto max-w-6xl p-4 md:p-8">{pantalla}</main>
      </div>

      {/* Pestañas en teléfono */}
      <nav className="no-imprimir md:hidden fixed inset-x-0 bottom-0 z-30 grid bg-tarjeta border-t border-linea" style={{ gridTemplateColumns: `repeat(${visibles.length}, 1fr)` }}>
        {visibles.map(({ id, nombre, Icono }) => (
          <a key={id} href={`#/${id}`} className={`relative flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold ${activa === id ? "text-marca" : "text-mute"}`}>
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
