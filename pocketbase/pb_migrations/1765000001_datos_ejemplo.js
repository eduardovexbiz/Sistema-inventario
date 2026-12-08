/// <reference path="../pb_data/types.d.ts" />
// Datos de ejemplo (tienda ficticia Morrocoy). Generado por web/scripts/generar-semilla.mjs.
// Para una tienda real: borra este archivo antes del primer arranque y carga sus datos.

const SEMILLA = {
 "tienda": {
  "id": "tienda000000001",
  "nombre": "Morrocoy",
  "lema": "Lubricantes y Repuestos",
  "rif": "J-50123456-7",
  "telefono": "0414-555-0123",
  "direccion": "Av. Principal, Tucacas",
  "logo": "",
  "color_primario": "#1d2127",
  "color_acento": "#1f9e8f",
  "color_alerta": "#d6405f",
  "iva_pct": 16
 },
 "tasas": {
  "bcv": 312.45,
  "binance": 468.9
 },
 "categorias": [
  {
   "id": "cat000000000001",
   "nombre": "Aceites",
   "vexbiz": "Vehículos > Lubricantes y aceites"
  },
  {
   "id": "cat000000000002",
   "nombre": "Filtros",
   "vexbiz": "Vehículos > Repuestos > Filtros"
  },
  {
   "id": "cat000000000003",
   "nombre": "Encendido",
   "vexbiz": "Vehículos > Repuestos > Encendido"
  },
  {
   "id": "cat000000000004",
   "nombre": "Líquidos",
   "vexbiz": "Vehículos > Lubricantes y aceites > Líquidos"
  },
  {
   "id": "cat000000000005",
   "nombre": "Frenos",
   "vexbiz": "Vehículos > Repuestos > Frenos"
  }
 ],
 "atributos": [
  {
   "id": "atr000000000001",
   "nombre": "Viscosidad",
   "tipo": "lista",
   "opciones": [
    "0W-20",
    "5W-30",
    "10W-30",
    "15W-40",
    "20W-50"
   ],
   "clave": true,
   "orden": 1
  },
  {
   "id": "atr000000000002",
   "nombre": "Tipo",
   "tipo": "lista",
   "opciones": [
    "Mineral",
    "Semisintético",
    "Sintético"
   ],
   "clave": false,
   "orden": 2
  },
  {
   "id": "atr000000000003",
   "nombre": "Presentación",
   "tipo": "texto",
   "opciones": [],
   "clave": true,
   "orden": 3
  },
  {
   "id": "atr000000000004",
   "nombre": "Referencia",
   "tipo": "texto",
   "opciones": [],
   "clave": true,
   "orden": 4
  },
  {
   "id": "atr000000000005",
   "nombre": "Compatibilidad",
   "tipo": "texto",
   "opciones": [],
   "clave": false,
   "orden": 5
  },
  {
   "id": "atr000000000006",
   "nombre": "Norma",
   "tipo": "texto",
   "opciones": [],
   "clave": false,
   "orden": 6
  },
  {
   "id": "atr000000000007",
   "nombre": "Ubicación",
   "tipo": "texto",
   "opciones": [],
   "clave": true,
   "orden": 7
  },
  {
   "id": "atr000000000008",
   "nombre": "Importado",
   "tipo": "si_no",
   "opciones": [],
   "clave": false,
   "orden": 8
  }
 ],
 "plantillas": [
  {
   "id": "plt000000000001",
   "nombre": "Aceites",
   "atributos": [
    "atr000000000001",
    "atr000000000002",
    "atr000000000003",
    "atr000000000006",
    "atr000000000007"
   ]
  },
  {
   "id": "plt000000000002",
   "nombre": "Filtros",
   "atributos": [
    "atr000000000004",
    "atr000000000005",
    "atr000000000007",
    "atr000000000008"
   ]
  },
  {
   "id": "plt000000000003",
   "nombre": "Líquidos y grasas",
   "atributos": [
    "atr000000000003",
    "atr000000000006",
    "atr000000000007"
   ]
  },
  {
   "id": "plt000000000004",
   "nombre": "Repuestos",
   "atributos": [
    "atr000000000004",
    "atr000000000005",
    "atr000000000007",
    "atr000000000008"
   ]
  }
 ],
 "productos": [
  {
   "id": "prod00000000001",
   "codigo": "7591001",
   "nombre": "Aceite 15W-40 mineral 1 L",
   "marca": "Venoco",
   "categoria": "cat000000000001",
   "precio_usd": 6.5,
   "costo_usd": 4.1,
   "aplica_iva": true,
   "stock": 48,
   "stock_min": 12,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "15W-40",
    "atr000000000002": "Mineral",
    "atr000000000003": "1 litro",
    "atr000000000007": "Estante A2"
   },
   "vexbiz_categoria": "Vehículos > Lubricantes y aceites",
   "activo": true,
   "creado_hace": 120,
   "restock_hace": 9
  },
  {
   "id": "prod00000000002",
   "codigo": "7591002",
   "nombre": "Aceite 20W-50 semisintético 4 L",
   "marca": "Inca",
   "categoria": "cat000000000001",
   "precio_usd": 24,
   "costo_usd": 16.5,
   "aplica_iva": true,
   "stock": 9,
   "stock_min": 10,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "20W-50",
    "atr000000000002": "Semisintético",
    "atr000000000003": "Galón 4 L",
    "atr000000000007": "Estante A3"
   },
   "vexbiz_categoria": "Vehículos > Lubricantes y aceites",
   "activo": true,
   "creado_hace": 95,
   "restock_hace": null
  },
  {
   "id": "prod00000000003",
   "codigo": "7591003",
   "nombre": "Aceite 5W-30 sintético 1 L",
   "marca": "Castrol",
   "categoria": "cat000000000001",
   "precio_usd": 11.8,
   "costo_usd": 7.9,
   "aplica_iva": true,
   "stock": 22,
   "stock_min": 8,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "5W-30",
    "atr000000000002": "Sintético",
    "atr000000000003": "1 litro",
    "atr000000000006": "API SP",
    "atr000000000007": "Estante A1",
    "atr000000000008": "Sí"
   },
   "vexbiz_categoria": "Vehículos > Lubricantes y aceites",
   "activo": true,
   "creado_hace": 88,
   "restock_hace": 15
  },
  {
   "id": "prod00000000004",
   "codigo": "7591004",
   "nombre": "Filtro de aceite PH3614",
   "marca": "Fram",
   "categoria": "cat000000000002",
   "precio_usd": 5.2,
   "costo_usd": 3,
   "aplica_iva": true,
   "stock": 31,
   "stock_min": 10,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000004": "PH3614",
    "atr000000000005": "Corolla, Yaris, Terios",
    "atr000000000007": "Gaveta F1",
    "atr000000000008": "Sí"
   },
   "vexbiz_categoria": "Vehículos > Repuestos > Filtros",
   "activo": true,
   "creado_hace": 75,
   "restock_hace": 4
  },
  {
   "id": "prod00000000005",
   "codigo": "7591005",
   "nombre": "Filtro de aire CA9482",
   "marca": "Wix",
   "categoria": "cat000000000002",
   "precio_usd": 9.9,
   "costo_usd": 6.2,
   "aplica_iva": true,
   "stock": 4,
   "stock_min": 6,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000004": "CA9482",
    "atr000000000005": "Aveo 1.6",
    "atr000000000007": "Gaveta F3"
   },
   "vexbiz_categoria": "Vehículos > Repuestos > Filtros",
   "activo": true,
   "creado_hace": 60,
   "restock_hace": null
  },
  {
   "id": "prod00000000006",
   "codigo": "7591006",
   "nombre": "Bujía de iridio ILZKR7B11",
   "marca": "NGK",
   "categoria": "cat000000000003",
   "precio_usd": 8.4,
   "costo_usd": 5.1,
   "aplica_iva": true,
   "stock": 60,
   "stock_min": 16,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000004": "ILZKR7B11",
    "atr000000000007": "Vitrina 1",
    "atr000000000008": "Sí"
   },
   "vexbiz_categoria": "Vehículos > Repuestos > Encendido",
   "activo": true,
   "creado_hace": 52,
   "restock_hace": 22
  },
  {
   "id": "prod00000000007",
   "codigo": "7591007",
   "nombre": "Refrigerante verde 1 gal",
   "marca": "Prestone",
   "categoria": "cat000000000004",
   "precio_usd": 12.5,
   "costo_usd": 8,
   "aplica_iva": true,
   "stock": 15,
   "stock_min": 6,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000003": "Galón",
    "atr000000000007": "Piso B"
   },
   "vexbiz_categoria": "Vehículos > Lubricantes y aceites > Líquidos",
   "activo": true,
   "creado_hace": 40,
   "restock_hace": 11
  },
  {
   "id": "prod00000000008",
   "codigo": "7591008",
   "nombre": "Líquido de frenos DOT 4 500 ml",
   "marca": "Bosch",
   "categoria": "cat000000000004",
   "precio_usd": 7.3,
   "costo_usd": 4.4,
   "aplica_iva": true,
   "stock": 3,
   "stock_min": 8,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000006": "DOT 4",
    "atr000000000003": "500 ml",
    "atr000000000007": "Estante C1"
   },
   "vexbiz_categoria": "Vehículos > Lubricantes y aceites > Líquidos",
   "activo": true,
   "creado_hace": 33,
   "restock_hace": null
  },
  {
   "id": "prod00000000009",
   "codigo": "7591009",
   "nombre": "Grasa multipropósito 500 g",
   "marca": "Venoco",
   "categoria": "cat000000000004",
   "precio_usd": 4.8,
   "costo_usd": 2.9,
   "aplica_iva": true,
   "stock": 27,
   "stock_min": 6,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000006": "NLGI 2",
    "atr000000000003": "Pote 500 g",
    "atr000000000007": "Estante C2"
   },
   "vexbiz_categoria": "Vehículos > Lubricantes y aceites > Líquidos",
   "activo": true,
   "creado_hace": 21,
   "restock_hace": 30
  },
  {
   "id": "prod00000000010",
   "codigo": "7591010",
   "nombre": "Pastillas de freno delanteras",
   "marca": "Bendix",
   "categoria": "cat000000000005",
   "precio_usd": 28,
   "costo_usd": 18,
   "aplica_iva": true,
   "stock": 7,
   "stock_min": 4,
   "unidad": "juego",
   "foto": "",
   "atributos": {
    "atr000000000005": "Hilux 2006 a 2015",
    "atr000000000007": "Gaveta D2"
   },
   "vexbiz_categoria": "Vehículos > Repuestos > Frenos",
   "activo": true,
   "creado_hace": 14,
   "restock_hace": 7
  },
  {
   "id": "prod00000000011",
   "codigo": "7591011",
   "nombre": "Aceite 10W-30 semisintético 1 L",
   "marca": "PDV",
   "categoria": "cat000000000001",
   "precio_usd": 7.9,
   "costo_usd": 5,
   "aplica_iva": true,
   "stock": 36,
   "stock_min": 10,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "10W-30",
    "atr000000000002": "Semisintético",
    "atr000000000003": "1 litro",
    "atr000000000007": "Estante A2"
   },
   "vexbiz_categoria": "Vehículos > Lubricantes y aceites",
   "activo": true,
   "creado_hace": 6,
   "restock_hace": null
  },
  {
   "id": "prod00000000012",
   "codigo": "7591012",
   "nombre": "Filtro de gasolina G3727",
   "marca": "Fram",
   "categoria": "cat000000000002",
   "precio_usd": 6.7,
   "costo_usd": 3.8,
   "aplica_iva": true,
   "stock": 12,
   "stock_min": 5,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000004": "G3727",
    "atr000000000005": "Corsa, Aveo, Spark",
    "atr000000000007": "Gaveta F2"
   },
   "vexbiz_categoria": "Vehículos > Repuestos > Filtros",
   "activo": true,
   "creado_hace": 2,
   "restock_hace": null
  }
 ]
};

migrate(
  (app) => {
    const guardar = (coleccion, datos) => {
      const r = new Record(app.findCollectionByNameOrId(coleccion));
      for (const [k, v] of Object.entries(datos)) r.set(k, v);
      app.save(r);
      return r;
    };
    guardar("tienda", SEMILLA.tienda);
    guardar("tasas", { fuente: "bcv", valor: SEMILLA.tasas.bcv });
    guardar("tasas", { fuente: "binance", valor: SEMILLA.tasas.binance });
    for (const c of SEMILLA.categorias) guardar("categorias", c);
    for (const a of SEMILLA.atributos) guardar("atributos", a);
    for (const p of SEMILLA.plantillas) guardar("plantillas", p);
    const hace = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10) + " 12:00:00.000Z";
    for (const { creado_hace, restock_hace, ...p } of SEMILLA.productos) {
      guardar("productos", { ...p, ultimo_restock: restock_hace === null ? "" : hace(restock_hace) });
    }

    // Cuentas de la demo. Cambia las claves al instalar en una tienda.
    for (const [email, clave, nombre, rol] of [["dueno@demo.local", "demo12345", "Carmen", "dueno"], ["caja@demo.local", "caja12345", "Luis", "cajero"]]) {
      const u = new Record(app.findCollectionByNameOrId("users"));
      u.setEmail(email);
      u.setPassword(clave);
      u.setVerified(true);
      u.set("emailVisibility", true);
      u.set("name", nombre);
      u.set("rol", rol);
      app.save(u);
    }
  },
  (app) => {
    for (const c of ["productos", "plantillas", "atributos", "categorias", "tasas", "tienda"]) {
      for (const r of app.findAllRecords(c)) app.delete(r);
    }
    for (const email of ["dueno@demo.local", "caja@demo.local"]) {
      try { app.delete(app.findAuthRecordByEmail("users", email)); } catch (_) {}
    }
  },
);
