import PocketBase, { type RecordModel } from "pocketbase";
import type { Backend } from "./backend";
import type { Atributo, Categoria, Plantilla, Producto, Rol, Tasas, Tienda, Usuario, Venta } from "./tipos";

// Backend real: PocketBase corriendo en la PC de la tienda.
// La app se sirve desde el mismo PocketBase, así que la dirección es la misma de la página.

export function crearServidor(url = window.location.origin): Backend {
  const pb = new PocketBase(url);
  const archivo = (r: RecordModel, campo: string) => (r[campo] ? pb.files.getURL(r, r[campo]) : "");

  const aUsuario = (r: RecordModel): Usuario => ({ id: r.id, nombre: r.name || r.email, email: r.email, rol: (r.rol || "cajero") as Rol });
  const aTienda = (r: RecordModel): Tienda => ({ ...(r as unknown as Tienda), logo: archivo(r, "logo") });
  const aProducto = (r: RecordModel): Producto => ({
    ...(r as unknown as Producto),
    foto: archivo(r, "foto"),
    foto_mini: r.foto ? pb.files.getURL(r, r.foto, { thumb: "200x200" }) : "",
    atributos: r.atributos || {},
    creado: r.created,
    ultimo_restock: (r.ultimo_restock || "").slice(0, 10),
  });
  const aVenta = (r: RecordModel): Venta => ({ ...(r as unknown as Venta), fecha: r.created });

  const formulario = (datos: Record<string, unknown>, campoArchivo?: string, f?: File) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(datos)) {
      if (k === "id" || k === "creado" || k === "foto_mini" || k === campoArchivo) continue;
      fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
    }
    if (campoArchivo && f) fd.append(campoArchivo, f);
    return fd;
  };

  return {
    modo: "servidor",
    usuario: () => (pb.authStore.isValid && pb.authStore.record ? aUsuario(pb.authStore.record) : null),
    async entrar(email, clave) {
      const r = await pb.collection("users").authWithPassword(email, clave);
      return aUsuario(r.record);
    },
    salir: () => pb.authStore.clear(),
    async tienda() {
      return aTienda(await pb.collection("tienda").getFirstListItem(""));
    },
    async guardarTienda(cambios, logo) {
      const actual = await pb.collection("tienda").getFirstListItem("");
      const datos = { ...cambios } as Record<string, unknown>;
      delete datos.logo;
      return aTienda(await pb.collection("tienda").update(actual.id, formulario(datos, "logo", logo)));
    },
    async tasas(): Promise<Tasas> {
      const ultima = async (fuente: string) => {
        try {
          return await pb.collection("tasas").getFirstListItem(`fuente="${fuente}"`, { sort: "-created" });
        } catch {
          return null;
        }
      };
      const [b, n] = await Promise.all([ultima("bcv"), ultima("binance")]);
      return { bcv: b?.valor ?? 0, binance: n?.valor ?? 0, fecha: b?.created ?? "" };
    },
    async guardarTasas(t) {
      await pb.collection("tasas").create({ fuente: "bcv", valor: t.bcv });
      await pb.collection("tasas").create({ fuente: "binance", valor: t.binance });
      return { ...t, fecha: new Date().toISOString() };
    },
    categorias: async () => (await pb.collection("categorias").getFullList({ sort: "nombre" })) as unknown as Categoria[],
    atributos: async () => (await pb.collection("atributos").getFullList({ sort: "orden" })) as unknown as Atributo[],
    crearAtributo: async (a) => (await pb.collection("atributos").create(a)) as unknown as Atributo,
    async borrarAtributo(id) {
      await pb.collection("atributos").delete(id);
    },
    plantillas: async () => (await pb.collection("plantillas").getFullList({ sort: "nombre" })) as unknown as Plantilla[],
    async guardarPlantilla(p) {
      const datos = { nombre: p.nombre, atributos: p.atributos };
      const r = p.id ? await pb.collection("plantillas").update(p.id, datos) : await pb.collection("plantillas").create(datos);
      return r as unknown as Plantilla;
    },
    async borrarPlantilla(id) {
      await pb.collection("plantillas").delete(id);
    },
    usuarios: async () => (await pb.collection("users").getFullList({ sort: "name" })).map(aUsuario),
    async crearUsuario(n) {
      const r = await pb.collection("users").create({ name: n.nombre, email: n.email, password: n.clave, passwordConfirm: n.clave, rol: n.rol, emailVisibility: true });
      return aUsuario(r);
    },
    productos: async () => (await pb.collection("productos").getFullList({ sort: "nombre", batch: 1000 })).map(aProducto),
    async guardarProducto(p, foto) {
      const fd = formulario(p as unknown as Record<string, unknown>, "foto", foto);
      const r = p.id ? await pb.collection("productos").update(p.id, fd) : await pb.collection("productos").create(fd);
      return aProducto(r);
    },
    async cobrar(v) {
      const r = await pb.send("/api/caja/cobrar", { method: "POST", body: v });
      return aVenta(r as RecordModel);
    },
    async ventasEntre(desde, hasta) {
      return (
        await pb.collection("ventas").getFullList({
          filter: pb.filter("created >= {:d} && created < {:h}", { d: desde, h: hasta }),
          sort: "created",
        })
      ).map(aVenta);
    },
  };
}
