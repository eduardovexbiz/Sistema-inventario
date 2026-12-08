/// <reference path="../pb_data/types.d.ts" />
// Esquema de datos del sistema de inventario (Fase 0).
// PocketBase aplica este archivo solo la primera vez que arranca.

const AUTH = '@request.auth.id != ""';
const DUENO = '@request.auth.rol = "dueno"';
const EDITOR = '(@request.auth.rol = "dueno" || @request.auth.rol = "encargado")';

const fechas = () => [
  { name: "created", type: "autodate", onCreate: true, onUpdate: false },
  { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
];

migrate(
  (app) => {
    // Usuarios: se agrega el rol. El dueño crea las cuentas.
    const users = app.findCollectionByNameOrId("users");
    users.fields.add(new SelectField({ name: "rol", values: ["dueno", "encargado", "cajero"], maxSelect: 1, required: true }));
    users.listRule = `id = @request.auth.id || ${DUENO}`;
    users.viewRule = `id = @request.auth.id || ${DUENO}`;
    users.createRule = DUENO;
    // Nadie puede subirse el rol a sí mismo; solo el dueño cambia roles.
    users.updateRule = `(id = @request.auth.id && @request.body.rol:isset = false) || ${DUENO}`;
    users.deleteRule = DUENO;
    app.save(users);

    // Datos de la tienda (un solo registro): nombre, logo, colores, IVA.
    app.save(new Collection({
      type: "base", name: "tienda",
      // Público para que la pantalla de entrada muestre el logo y los colores.
      listRule: "", viewRule: "", updateRule: DUENO, createRule: null, deleteRule: null,
      fields: [
        { name: "nombre", type: "text", required: true },
        { name: "lema", type: "text" },
        { name: "rif", type: "text" },
        { name: "telefono", type: "text" },
        { name: "direccion", type: "text" },
        { name: "logo", type: "file", maxSelect: 1, maxSize: 5242880, mimeTypes: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"] },
        { name: "color_primario", type: "text" },
        { name: "color_acento", type: "text" },
        { name: "color_alerta", type: "text" },
        { name: "iva_pct", type: "number", min: 0, max: 100 },
        ...fechas(),
      ],
    }));

    // Tasas BCV y Binance: cada actualización queda en el historial.
    app.save(new Collection({
      type: "base", name: "tasas",
      listRule: AUTH, viewRule: AUTH, createRule: EDITOR, updateRule: null, deleteRule: DUENO,
      fields: [
        { name: "fuente", type: "select", values: ["bcv", "binance"], maxSelect: 1, required: true },
        { name: "valor", type: "number", min: 0, required: true },
        ...fechas(),
      ],
      indexes: ["CREATE INDEX idx_tasas_fuente ON tasas (fuente, created)"],
    }));

    const categorias = new Collection({
      type: "base", name: "categorias",
      listRule: AUTH, viewRule: AUTH, createRule: EDITOR, updateRule: EDITOR, deleteRule: DUENO,
      fields: [
        { name: "nombre", type: "text", required: true },
        // Ruta equivalente en la taxonomía de Vexbiz (opcional), para sincronizar después.
        { name: "vexbiz", type: "text" },
        ...fechas(),
      ],
    });
    app.save(categorias);

    // Atributos que define la tienda: cada uno es una "columna" más para todos los productos.
    app.save(new Collection({
      type: "base", name: "atributos",
      listRule: AUTH, viewRule: AUTH, createRule: EDITOR, updateRule: EDITOR, deleteRule: DUENO,
      fields: [
        { name: "nombre", type: "text", required: true },
        { name: "tipo", type: "select", values: ["texto", "numero", "lista", "si_no"], maxSelect: 1, required: true },
        { name: "opciones", type: "json" },
        { name: "clave", type: "bool" },
        { name: "orden", type: "number" },
        ...fechas(),
      ],
    }));

    // Plantillas de atributos por tipo de producto (Aceites, Filtros…).
    app.save(new Collection({
      type: "base", name: "plantillas",
      listRule: AUTH, viewRule: AUTH, createRule: EDITOR, updateRule: EDITOR, deleteRule: EDITOR,
      fields: [
        { name: "nombre", type: "text", required: true },
        { name: "atributos", type: "relation", collectionId: app.findCollectionByNameOrId("atributos").id, maxSelect: 100 },
        ...fechas(),
      ],
    }));

    const productos = new Collection({
      type: "base", name: "productos",
      listRule: AUTH, viewRule: AUTH, createRule: EDITOR, updateRule: EDITOR, deleteRule: DUENO,
      fields: [
        { name: "codigo", type: "text", required: true },
        { name: "nombre", type: "text", required: true },
        { name: "marca", type: "text" },
        { name: "categoria", type: "relation", collectionId: categorias.id, maxSelect: 1 },
        { name: "precio_usd", type: "number", min: 0 },
        { name: "costo_usd", type: "number", min: 0 },
        { name: "aplica_iva", type: "bool" },
        { name: "stock", type: "number" },
        { name: "stock_min", type: "number", min: 0 },
        { name: "unidad", type: "text" },
        { name: "foto", type: "file", maxSelect: 1, maxSize: 5242880, mimeTypes: ["image/png", "image/jpeg", "image/webp"], thumbs: ["200x200"] },
        // Valores de atributos: { idAtributo: valor }.
        { name: "atributos", type: "json" },
        { name: "vexbiz_categoria", type: "text" },
        { name: "activo", type: "bool" },
        // Fecha del último restock (opcional). La fecha de agregado es "created".
        { name: "ultimo_restock", type: "date" },
        ...fechas(),
      ],
      indexes: ["CREATE UNIQUE INDEX idx_productos_codigo ON productos (codigo)", "CREATE INDEX idx_productos_nombre ON productos (nombre)"],
    });
    app.save(productos);

    // Ventas: solo se crean por la ruta /api/caja/cobrar (ver pb_hooks/caja.pb.js).
    const ventas = new Collection({
      type: "base", name: "ventas",
      listRule: AUTH, viewRule: AUTH, createRule: null, updateRule: null, deleteRule: null,
      fields: [
        { name: "numero", type: "number", required: true, onlyInt: true },
        { name: "cliente", type: "text" },
        { name: "telefono", type: "text" },
        { name: "correo", type: "text" },
        { name: "metodo_pago", type: "select", values: ["efectivo_usd", "efectivo_bs", "pago_movil", "punto", "zelle", "binance"], maxSelect: 1 },
        // Copia de las líneas al momento de vender (nombre y precio no cambian después).
        { name: "items", type: "json", required: true },
        { name: "subtotal_usd", type: "number" },
        { name: "iva_usd", type: "number" },
        { name: "total_usd", type: "number" },
        { name: "tasa_bcv", type: "number" },
        { name: "tasa_binance", type: "number" },
        { name: "cajero", type: "relation", collectionId: users.id, maxSelect: 1 },
        { name: "cajero_nombre", type: "text" },
        ...fechas(),
      ],
      indexes: ["CREATE UNIQUE INDEX idx_ventas_numero ON ventas (numero)", "CREATE INDEX idx_ventas_created ON ventas (created)"],
    });
    app.save(ventas);

    // Cada cambio de stock queda registrado (ventas, entradas, ajustes).
    app.save(new Collection({
      type: "base", name: "movimientos",
      listRule: EDITOR, viewRule: EDITOR, createRule: null, updateRule: null, deleteRule: null,
      fields: [
        { name: "producto", type: "relation", collectionId: productos.id, maxSelect: 1, required: true },
        { name: "tipo", type: "select", values: ["venta", "entrada", "ajuste"], maxSelect: 1, required: true },
        { name: "cantidad", type: "number", required: true },
        { name: "venta", type: "relation", collectionId: ventas.id, maxSelect: 1 },
        { name: "usuario", type: "relation", collectionId: users.id, maxSelect: 1 },
        { name: "nota", type: "text" },
        ...fechas(),
      ],
    }));
  },
  (app) => {
    for (const n of ["movimientos", "ventas", "productos", "plantillas", "atributos", "categorias", "tasas", "tienda"]) {
      app.delete(app.findCollectionByNameOrId(n));
    }
    const users = app.findCollectionByNameOrId("users");
    users.fields.removeByName("rol");
    app.save(users);
  },
);
