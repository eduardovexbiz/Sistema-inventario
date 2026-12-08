import type { Atributo, Categoria, NuevaVenta, NuevoUsuario, Plantilla, Producto, Tasas, Tienda, Usuario, Venta } from "./tipos";

/**
 * Todo lo que la app necesita de los datos. Hay dos implementaciones:
 * - servidor: PocketBase en la PC de la tienda (uso real).
 * - demo: datos de ejemplo guardados en el navegador (vista previa sin servidor).
 */
export interface Backend {
  modo: "demo" | "servidor";
  usuario(): Usuario | null;
  entrar(email: string, clave: string): Promise<Usuario>;
  salir(): void;
  tienda(): Promise<Tienda>;
  guardarTienda(cambios: Partial<Tienda>, logo?: File): Promise<Tienda>;
  tasas(): Promise<Tasas>;
  guardarTasas(t: Omit<Tasas, "fecha">): Promise<Tasas>;
  categorias(): Promise<Categoria[]>;
  atributos(): Promise<Atributo[]>;
  crearAtributo(a: Omit<Atributo, "id">): Promise<Atributo>;
  /** Borra el atributo para todos los productos. */
  borrarAtributo(id: string): Promise<void>;
  plantillas(): Promise<Plantilla[]>;
  guardarPlantilla(p: Plantilla): Promise<Plantilla>;
  borrarPlantilla(id: string): Promise<void>;
  usuarios(): Promise<Usuario[]>;
  crearUsuario(u: NuevoUsuario): Promise<Usuario>;
  productos(): Promise<Producto[]>;
  guardarProducto(p: Producto, foto?: File): Promise<Producto>;
  /** Registra la venta y descuenta el stock en una sola operación. */
  cobrar(v: NuevaVenta): Promise<Venta>;
  /** Ventas con fecha en [desde, hasta). */
  ventasEntre(desde: Date, hasta: Date): Promise<Venta[]>;
}
