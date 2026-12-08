// Tipos compartidos por la app. Los nombres coinciden con las colecciones de PocketBase.

export type Rol = "dueno" | "encargado" | "cajero";

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface Tienda {
  id: string;
  nombre: string;
  lema: string;
  rif: string;
  telefono: string;
  direccion: string;
  /** URL de la imagen del logo (archivo en PocketBase o data: URL en la demo). */
  logo: string;
  color_primario: string;
  color_acento: string;
  color_alerta: string;
  /** IVA en porcentaje, por ejemplo 16. */
  iva_pct: number;
}

export type FuenteTasa = "bcv" | "binance";

export interface Tasas {
  bcv: number;
  binance: number;
  fecha: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  /** Ruta de la taxonomía de Vexbiz equivalente (opcional). */
  vexbiz: string;
}

export type TipoAtributo = "texto" | "numero" | "lista" | "si_no";

/** Atributo definido por la tienda. Cada uno es una "columna" más para todos los productos. */
export interface Atributo {
  id: string;
  nombre: string;
  tipo: TipoAtributo;
  opciones: string[];
  /** Si es clave, se muestra en la lista de productos y en el teléfono. */
  clave: boolean;
  orden: number;
}

export interface Producto {
  id: string;
  codigo: string;
  nombre: string;
  marca: string;
  categoria: string;
  /** Precio de venta en USD, sin IVA. */
  precio_usd: number;
  costo_usd: number;
  aplica_iva: boolean;
  stock: number;
  stock_min: number;
  unidad: string;
  foto: string;
  /** Miniatura para listas (en el servidor la genera PocketBase). */
  foto_mini: string;
  /** Valores de atributos, por id de atributo. */
  atributos: Record<string, string>;
  /** Categoría de la taxonomía Vexbiz para sincronizar más adelante (opcional). */
  vexbiz_categoria: string;
  activo: boolean;
  /** Fecha en que se agregó (la pone el sistema). */
  creado: string;
  /** Fecha del último restock (opcional, AAAA-MM-DD). */
  ultimo_restock: string;
}

/** Grupo de atributos para un tipo de producto, por ejemplo "Aceites". */
export interface Plantilla {
  id: string;
  nombre: string;
  atributos: string[];
}

export interface NuevoUsuario {
  nombre: string;
  email: string;
  clave: string;
  rol: Rol;
}

export interface LineaVenta {
  producto: string;
  codigo: string;
  nombre: string;
  cantidad: number;
  precio_usd: number;
  aplica_iva: boolean;
}

export type MetodoPago = "efectivo_usd" | "efectivo_bs" | "pago_movil" | "punto" | "zelle" | "binance";

export interface NuevaVenta {
  cliente: string;
  telefono: string;
  correo: string;
  metodo_pago: MetodoPago;
  items: LineaVenta[];
}

export interface Venta extends NuevaVenta {
  id: string;
  numero: number;
  fecha: string;
  subtotal_usd: number;
  iva_usd: number;
  total_usd: number;
  tasa_bcv: number;
  tasa_binance: number;
  cajero_nombre: string;
}
