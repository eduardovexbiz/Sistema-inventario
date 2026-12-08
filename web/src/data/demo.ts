import type { Backend } from "./backend";
import type { Atributo, Categoria, NuevaVenta, Plantilla, Producto, Rol, Tasas, Tienda, Usuario, Venta } from "./tipos";
import { totales } from "./precios";
import semilla from "./semilla.json";

// Backend de demostración: guarda todo en el navegador (localStorage).
// Sirve para mostrar la app sin instalar nada.

// Cada tienda de ejemplo guarda aparte, aunque varias demos compartan el mismo sitio web.
const CLAVE = "inventario-demo-v2-" + semilla.tienda.nombre;
const SESION = "inventario-demo-sesion-" + semilla.tienda.nombre;

interface UsuarioDemo extends Usuario {
  clave: string;
}

interface Estado {
  tienda: Tienda;
  tasas: Tasas;
  categorias: Categoria[];
  atributos: Atributo[];
  plantillas: Plantilla[];
  productos: Producto[];
  ventas: Venta[];
  usuarios: UsuarioDemo[];
}

const leer = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const escribir = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* navegador sin almacenamiento: seguimos en memoria */
  }
};

function nuevoId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(15)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
}

const haceDias = (d: number) => {
  const f = new Date();
  f.setDate(f.getDate() - d);
  return f;
};
const soloFecha = (f: Date) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;

/** Ventas de ejemplo de los últimos 14 días, siempre iguales. */
function ventasEjemplo(productos: Producto[], iva: number, tasas: Tasas): Venta[] {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ventas: Venta[] = [];
  const hoy = new Date();
  const metodos = ["efectivo_usd", "pago_movil", "punto", "efectivo_bs", "zelle"] as const;
  const clientes = ["Cliente de contado", "Cliente de contado", "Taller El Primo", "José Rodríguez", "María Pérez"];
  for (let d = 13; d >= 0; d--) {
    const n = 5 + Math.floor(rnd() * 7);
    for (let k = 0; k < n; k++) {
      const f = haceDias(d);
      f.setHours(8 + Math.floor(rnd() * 9), Math.floor(rnd() * 60), 0, 0);
      // Las de hoy van en las últimas horas, para que el inicio siempre muestre movimiento.
      if (d === 0) f.setTime(hoy.getTime() - Math.floor(rnd() * 5 * 3600 * 1000));
      const items = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => {
        const p = productos[Math.floor(rnd() * productos.length)];
        return { producto: p.id, codigo: p.codigo, nombre: p.nombre, cantidad: 1 + Math.floor(rnd() * 3), precio_usd: p.precio_usd, aplica_iva: p.aplica_iva };
      }).filter((l, i, a) => a.findIndex((x) => x.producto === l.producto) === i);
      const t = totales(items, iva);
      ventas.push({
        id: nuevoId(), numero: 0, fecha: f.toISOString(), cliente: clientes[Math.floor(rnd() * clientes.length)], telefono: "", correo: "",
        metodo_pago: metodos[Math.floor(rnd() * metodos.length)], items,
        subtotal_usd: t.subtotal, iva_usd: t.iva, total_usd: t.total, tasa_bcv: tasas.bcv, tasa_binance: tasas.binance, cajero_nombre: k % 3 ? "Carmen" : "Luis",
      });
    }
  }
  ventas.sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((v, i) => (v.numero = 1001 + i));
  return ventas;
}

function cargar(): Estado {
  const guardado = leer(CLAVE);
  if (guardado) {
    try {
      return JSON.parse(guardado);
    } catch {
      /* datos dañados: se vuelve a la semilla */
    }
  }
  const tasas = { ...semilla.tasas, fecha: new Date().toISOString() };
  const productos: Producto[] = semilla.productos.map(({ creado_hace, restock_hace, ...p }) => ({
    ...(p as unknown as Producto),
    creado: haceDias(creado_hace).toISOString(),
    ultimo_restock: restock_hace === null ? "" : soloFecha(haceDias(restock_hace)),
  }));
  return {
    tienda: semilla.tienda,
    tasas,
    categorias: semilla.categorias,
    atributos: semilla.atributos as Atributo[],
    plantillas: semilla.plantillas,
    productos,
    ventas: ventasEjemplo(productos, semilla.tienda.iva_pct, tasas),
    usuarios: [
      { id: "usr000000000001", nombre: "Carmen", email: "dueno@demo.local", rol: "dueno", clave: "demo12345" },
      { id: "usr000000000002", nombre: "Luis", email: "caja@demo.local", rol: "cajero", clave: "caja12345" },
    ],
  };
}

const leerArchivo = (f: File) =>
  new Promise<string>((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = mal;
    r.readAsDataURL(f);
  });

const publico = ({ clave: _c, ...u }: UsuarioDemo): Usuario => u;

export function crearDemo(): Backend {
  let e = cargar();
  const guardar = () => escribir(CLAVE, JSON.stringify(e));
  const copia = <T,>(x: T): T => structuredClone(x);
  const sesion = () => e.usuarios.find((u) => u.id === leer(SESION));

  return {
    modo: "demo",
    usuario: () => {
      const u = sesion();
      return u ? publico(u) : null;
    },
    async entrar(email, clave) {
      const u = e.usuarios.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.clave === clave);
      if (!u) throw new Error("Correo o clave incorrectos");
      escribir(SESION, u.id);
      return publico(u);
    },
    salir: () => escribir(SESION, null),
    tienda: async () => copia(e.tienda),
    async guardarTienda(cambios, logo) {
      e.tienda = { ...e.tienda, ...cambios, ...(logo ? { logo: await leerArchivo(logo) } : {}) };
      guardar();
      return copia(e.tienda);
    },
    tasas: async () => copia(e.tasas),
    async guardarTasas(t) {
      e.tasas = { ...t, fecha: new Date().toISOString() };
      guardar();
      return copia(e.tasas);
    },
    categorias: async () => copia(e.categorias),
    atributos: async () => copia(e.atributos).sort((a, b) => a.orden - b.orden),
    async crearAtributo(a) {
      const nuevo = { ...a, id: nuevoId() };
      e.atributos.push(nuevo);
      guardar();
      return nuevo;
    },
    async borrarAtributo(id) {
      e.atributos = e.atributos.filter((a) => a.id !== id);
      e.plantillas = e.plantillas.map((p) => ({ ...p, atributos: p.atributos.filter((x) => x !== id) }));
      for (const p of e.productos) delete p.atributos[id];
      guardar();
    },
    plantillas: async () => copia(e.plantillas),
    async guardarPlantilla(p) {
      const lista = { ...p, id: p.id || nuevoId() };
      const i = e.plantillas.findIndex((x) => x.id === lista.id);
      if (i >= 0) e.plantillas[i] = lista;
      else e.plantillas.push(lista);
      guardar();
      return copia(lista);
    },
    async borrarPlantilla(id) {
      e.plantillas = e.plantillas.filter((p) => p.id !== id);
      guardar();
    },
    usuarios: async () => e.usuarios.map(publico),
    async crearUsuario(n) {
      if (e.usuarios.some((u) => u.email.toLowerCase() === n.email.toLowerCase())) throw new Error("Ya existe una cuenta con ese correo");
      const u: UsuarioDemo = { id: nuevoId(), nombre: n.nombre, email: n.email, rol: n.rol as Rol, clave: n.clave };
      e.usuarios.push(u);
      guardar();
      return publico(u);
    },
    productos: async () => copia(e.productos),
    async guardarProducto(p, foto) {
      const listo: Producto = {
        ...p,
        id: p.id || nuevoId(),
        creado: p.creado || new Date().toISOString(),
        ...(foto ? { foto: await leerArchivo(foto) } : {}),
      };
      listo.foto_mini = listo.foto;
      const i = e.productos.findIndex((x) => x.id === listo.id);
      if (i >= 0) e.productos[i] = listo;
      else e.productos.push(listo);
      guardar();
      return copia(listo);
    },
    async cobrar(v: NuevaVenta) {
      for (const l of v.items) {
        const p = e.productos.find((x) => x.id === l.producto);
        if (!p) throw new Error("Producto no encontrado: " + l.nombre);
        if (p.stock < l.cantidad) throw new Error(`Sin existencia suficiente de ${p.nombre} (quedan ${p.stock})`);
      }
      for (const l of v.items) e.productos.find((x) => x.id === l.producto)!.stock -= l.cantidad;
      const t = totales(v.items, e.tienda.iva_pct);
      const venta: Venta = {
        ...v, id: nuevoId(), numero: Math.max(1000, ...e.ventas.map((x) => x.numero)) + 1, fecha: new Date().toISOString(),
        subtotal_usd: t.subtotal, iva_usd: t.iva, total_usd: t.total, tasa_bcv: e.tasas.bcv, tasa_binance: e.tasas.binance, cajero_nombre: sesion()?.nombre ?? "",
      };
      e.ventas.push(venta);
      guardar();
      return copia(venta);
    },
    ventasEntre: async (desde, hasta) => copia(e.ventas.filter((v) => new Date(v.fecha) >= desde && new Date(v.fecha) < hasta)),
  };
}

/** Borra los cambios de la demo y vuelve a los datos de ejemplo. */
export function reiniciarDemo() {
  escribir(CLAVE, null);
}
