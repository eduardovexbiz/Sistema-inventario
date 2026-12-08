import type { Backend } from "./backend";
import type { Atributo, Categoria, NuevaVenta, Producto, Tasas, Tienda, Usuario, Venta } from "./tipos";
import { totales } from "./precios";
import semilla from "./semilla.json";

// Backend de demostración: guarda todo en el navegador (localStorage).
// Sirve para mostrar la app sin instalar nada.

const CLAVE = "inventario-demo-v1";

interface Estado {
  tienda: Tienda;
  tasas: Tasas;
  categorias: Categoria[];
  atributos: Atributo[];
  productos: Producto[];
  ventas: Venta[];
}

const usuarioDemo: Usuario = { id: "usr000000000001", nombre: "Carmen", email: "dueno@demo.local", rol: "dueno" };

function nuevoId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(15)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
}

/** Ventas de ejemplo de los últimos 7 días, siempre iguales. */
function ventasEjemplo(productos: Producto[], iva: number, tasas: Tasas): Venta[] {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ventas: Venta[] = [];
  const hoy = new Date();
  for (let d = 6; d >= 0; d--) {
    const n = 5 + Math.floor(rnd() * 7);
    for (let k = 0; k < n; k++) {
      const f = new Date(hoy);
      f.setDate(hoy.getDate() - d);
      f.setHours(8 + Math.floor(rnd() * 9), Math.floor(rnd() * 60), 0, 0);
      // Las de hoy van en las últimas horas, para que el inicio siempre muestre movimiento.
      if (d === 0) f.setTime(hoy.getTime() - Math.floor(rnd() * 5 * 3600 * 1000));
      const items = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => {
        const p = productos[Math.floor(rnd() * productos.length)];
        return { producto: p.id, codigo: p.codigo, nombre: p.nombre, cantidad: 1 + Math.floor(rnd() * 3), precio_usd: p.precio_usd, aplica_iva: p.aplica_iva };
      });
      const t = totales(items, iva);
      ventas.push({
        id: nuevoId(), numero: 0, fecha: f.toISOString(), cliente: "Cliente de contado", telefono: "", correo: "",
        metodo_pago: (["efectivo_usd", "pago_movil", "punto", "efectivo_bs"] as const)[Math.floor(rnd() * 4)], items,
        subtotal_usd: t.subtotal, iva_usd: t.iva, total_usd: t.total, tasa_bcv: tasas.bcv, tasa_binance: tasas.binance, cajero_nombre: "Carmen",
      });
    }
  }
  ventas.sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((v, i) => (v.numero = 1001 + i));
  return ventas;
}

function cargar(): Estado {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado);
  } catch {
    /* navegador sin almacenamiento: se usan los datos de ejemplo */
  }
  const tasas = { ...semilla.tasas, fecha: new Date().toISOString() };
  const productos = semilla.productos as unknown as Producto[];
  return {
    tienda: semilla.tienda,
    tasas,
    categorias: semilla.categorias,
    atributos: semilla.atributos as Atributo[],
    productos,
    ventas: ventasEjemplo(productos, semilla.tienda.iva_pct, tasas),
  };
}

const leerArchivo = (f: File) =>
  new Promise<string>((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = mal;
    r.readAsDataURL(f);
  });

export function crearDemo(): Backend {
  let e = cargar();
  const guardar = () => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(e));
    } catch {
      /* sin espacio: seguimos en memoria */
    }
  };
  const copia = <T,>(x: T): T => structuredClone(x);

  return {
    modo: "demo",
    usuario: () => usuarioDemo,
    entrar: async () => usuarioDemo,
    salir: () => {
      try {
        localStorage.removeItem(CLAVE);
      } catch {
        /* nada */
      }
      e = cargar();
    },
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
    productos: async () => copia(e.productos),
    async guardarProducto(p, foto) {
      const listo: Producto = { ...p, id: p.id || nuevoId(), ...(foto ? { foto: await leerArchivo(foto) } : {}) };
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
        subtotal_usd: t.subtotal, iva_usd: t.iva, total_usd: t.total, tasa_bcv: e.tasas.bcv, tasa_binance: e.tasas.binance, cajero_nombre: usuarioDemo.nombre,
      };
      e.ventas.push(venta);
      guardar();
      return copia(venta);
    },
    ventasDesde: async (desde) => copia(e.ventas.filter((v) => new Date(v.fecha) >= desde)),
  };
}
