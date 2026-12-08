/// <reference path="../pb_data/types.d.ts" />
// Datos de ejemplo (prototipo Ferretería Infinito). Generado por web/scripts/generar-semilla.mjs.
// Para una tienda real: borra este archivo antes del primer arranque y carga sus datos.

const SEMILLA = {
 "tienda": {
  "id": "tienda000000001",
  "nombre": "Ferretería Infinito",
  "lema": "Todo para construir",
  "rif": "J-40123456-1",
  "telefono": "0414-555-0188",
  "direccion": "Calle Comercio, local 3",
  "logo": "",
  "color_primario": "#1c1f26",
  "color_acento": "#f07c1e",
  "color_alerta": "#d63c3c",
  "iva_pct": 16
 },
 "tasas": {
  "bcv": 312.45,
  "binance": 468.9
 },
 "categorias": [
  {
   "id": "cat000000000001",
   "nombre": "Herramientas",
   "vexbiz": "Hogar y construcción > Herramientas"
  },
  {
   "id": "cat000000000002",
   "nombre": "Tornillería",
   "vexbiz": "Hogar y construcción > Ferretería > Tornillería"
  },
  {
   "id": "cat000000000003",
   "nombre": "Pintura",
   "vexbiz": "Hogar y construcción > Pinturas"
  },
  {
   "id": "cat000000000004",
   "nombre": "Plomería",
   "vexbiz": "Hogar y construcción > Plomería"
  },
  {
   "id": "cat000000000005",
   "nombre": "Electricidad",
   "vexbiz": "Hogar y construcción > Electricidad"
  }
 ],
 "atributos": [
  {
   "id": "atr000000000001",
   "nombre": "Medida",
   "tipo": "texto",
   "opciones": [],
   "clave": true,
   "orden": 1
  },
  {
   "id": "atr000000000002",
   "nombre": "Material",
   "tipo": "lista",
   "opciones": [
    "Acero",
    "Acero galvanizado",
    "Bronce",
    "PVC",
    "Cobre",
    "Madera"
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
   "nombre": "Color",
   "tipo": "texto",
   "opciones": [],
   "clave": true,
   "orden": 4
  },
  {
   "id": "atr000000000005",
   "nombre": "Acabado",
   "tipo": "lista",
   "opciones": [
    "Mate",
    "Satinado",
    "Brillante"
   ],
   "clave": false,
   "orden": 5
  },
  {
   "id": "atr000000000006",
   "nombre": "Voltaje",
   "tipo": "lista",
   "opciones": [
    "110 V",
    "220 V",
    "110/220 V"
   ],
   "clave": false,
   "orden": 6
  },
  {
   "id": "atr000000000007",
   "nombre": "Calibre",
   "tipo": "texto",
   "opciones": [],
   "clave": false,
   "orden": 7
  },
  {
   "id": "atr000000000008",
   "nombre": "Garantía",
   "tipo": "texto",
   "opciones": [],
   "clave": false,
   "orden": 8
  },
  {
   "id": "atr000000000009",
   "nombre": "Ubicación",
   "tipo": "texto",
   "opciones": [],
   "clave": true,
   "orden": 9
  }
 ],
 "plantillas": [
  {
   "id": "plt000000000001",
   "nombre": "Herramientas",
   "atributos": [
    "atr000000000002",
    "atr000000000001",
    "atr000000000006",
    "atr000000000008",
    "atr000000000009"
   ]
  },
  {
   "id": "plt000000000002",
   "nombre": "Tornillería",
   "atributos": [
    "atr000000000001",
    "atr000000000002",
    "atr000000000003",
    "atr000000000009"
   ]
  },
  {
   "id": "plt000000000003",
   "nombre": "Pintura",
   "atributos": [
    "atr000000000004",
    "atr000000000005",
    "atr000000000003",
    "atr000000000009"
   ]
  },
  {
   "id": "plt000000000004",
   "nombre": "Plomería",
   "atributos": [
    "atr000000000001",
    "atr000000000002",
    "atr000000000003",
    "atr000000000009"
   ]
  },
  {
   "id": "plt000000000005",
   "nombre": "Electricidad",
   "atributos": [
    "atr000000000006",
    "atr000000000007",
    "atr000000000004",
    "atr000000000009"
   ]
  }
 ],
 "productos": [
  {
   "id": "prod00000000001",
   "codigo": "7592001",
   "nombre": "Martillo de uña 16 oz",
   "marca": "Truper",
   "categoria": "cat000000000001",
   "precio_usd": 9.5,
   "costo_usd": 5.8,
   "aplica_iva": true,
   "stock": 18,
   "stock_min": 5,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000002": "Acero",
    "atr000000000008": "1 año",
    "atr000000000009": "Pasillo 1"
   },
   "vexbiz_categoria": "Hogar y construcción > Herramientas",
   "activo": true,
   "creado_hace": 150,
   "restock_hace": 12
  },
  {
   "id": "prod00000000002",
   "codigo": "7592002",
   "nombre": "Juego de destornilladores 6 piezas",
   "marca": "Stanley",
   "categoria": "cat000000000001",
   "precio_usd": 14.9,
   "costo_usd": 9.2,
   "aplica_iva": true,
   "stock": 7,
   "stock_min": 4,
   "unidad": "juego",
   "foto": "",
   "atributos": {
    "atr000000000002": "Acero",
    "atr000000000008": "De por vida",
    "atr000000000009": "Vitrina 2"
   },
   "vexbiz_categoria": "Hogar y construcción > Herramientas",
   "activo": true,
   "creado_hace": 141,
   "restock_hace": null
  },
  {
   "id": "prod00000000003",
   "codigo": "7592003",
   "nombre": "Cinta métrica 5 m",
   "marca": "Truper",
   "categoria": "cat000000000001",
   "precio_usd": 6.2,
   "costo_usd": 3.6,
   "aplica_iva": true,
   "stock": 25,
   "stock_min": 8,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "5 m",
    "atr000000000009": "Mostrador"
   },
   "vexbiz_categoria": "Hogar y construcción > Herramientas",
   "activo": true,
   "creado_hace": 132,
   "restock_hace": 5
  },
  {
   "id": "prod00000000004",
   "codigo": "7592004",
   "nombre": "Taladro percutor 1/2\" 650 W",
   "marca": "Black+Decker",
   "categoria": "cat000000000001",
   "precio_usd": 58,
   "costo_usd": 41,
   "aplica_iva": true,
   "stock": 3,
   "stock_min": 2,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000006": "110 V",
    "atr000000000008": "1 año",
    "atr000000000009": "Vitrina 1"
   },
   "vexbiz_categoria": "Hogar y construcción > Herramientas",
   "activo": true,
   "creado_hace": 123,
   "restock_hace": 20
  },
  {
   "id": "prod00000000005",
   "codigo": "7592005",
   "nombre": "Tornillo autorroscante 1\" caja x100",
   "marca": "Fix",
   "categoria": "cat000000000002",
   "precio_usd": 4.3,
   "costo_usd": 2.4,
   "aplica_iva": true,
   "stock": 40,
   "stock_min": 10,
   "unidad": "caja",
   "foto": "",
   "atributos": {
    "atr000000000001": "1\"",
    "atr000000000002": "Acero galvanizado",
    "atr000000000003": "Caja x100",
    "atr000000000009": "Gaveta T3"
   },
   "vexbiz_categoria": "Hogar y construcción > Ferretería > Tornillería",
   "activo": true,
   "creado_hace": 114,
   "restock_hace": 3
  },
  {
   "id": "prod00000000006",
   "codigo": "7592006",
   "nombre": "Clavo de acero 2\" kg",
   "marca": "Fix",
   "categoria": "cat000000000002",
   "precio_usd": 3.8,
   "costo_usd": 2.1,
   "aplica_iva": true,
   "stock": 9,
   "stock_min": 10,
   "unidad": "kg",
   "foto": "",
   "atributos": {
    "atr000000000001": "2\"",
    "atr000000000002": "Acero",
    "atr000000000003": "Por kilo",
    "atr000000000009": "Gaveta T1"
   },
   "vexbiz_categoria": "Hogar y construcción > Ferretería > Tornillería",
   "activo": true,
   "creado_hace": 105,
   "restock_hace": null
  },
  {
   "id": "prod00000000007",
   "codigo": "7592007",
   "nombre": "Taco plástico 1/4\" bolsa x50",
   "marca": "Fix",
   "categoria": "cat000000000002",
   "precio_usd": 1.9,
   "costo_usd": 0.9,
   "aplica_iva": true,
   "stock": 60,
   "stock_min": 15,
   "unidad": "bolsa",
   "foto": "",
   "atributos": {
    "atr000000000001": "1/4\"",
    "atr000000000003": "Bolsa x50",
    "atr000000000009": "Gaveta T5"
   },
   "vexbiz_categoria": "Hogar y construcción > Ferretería > Tornillería",
   "activo": true,
   "creado_hace": 96,
   "restock_hace": 8
  },
  {
   "id": "prod00000000008",
   "codigo": "7592008",
   "nombre": "Pintura de caucho blanco galón",
   "marca": "Montana",
   "categoria": "cat000000000003",
   "precio_usd": 22,
   "costo_usd": 15,
   "aplica_iva": true,
   "stock": 14,
   "stock_min": 6,
   "unidad": "galón",
   "foto": "",
   "atributos": {
    "atr000000000004": "Blanco",
    "atr000000000005": "Mate",
    "atr000000000003": "Galón",
    "atr000000000009": "Depósito A"
   },
   "vexbiz_categoria": "Hogar y construcción > Pinturas",
   "activo": true,
   "creado_hace": 87,
   "restock_hace": 15
  },
  {
   "id": "prod00000000009",
   "codigo": "7592009",
   "nombre": "Esmalte sintético negro 1/4 galón",
   "marca": "Sherwin Williams",
   "categoria": "cat000000000003",
   "precio_usd": 9.8,
   "costo_usd": 6.3,
   "aplica_iva": true,
   "stock": 4,
   "stock_min": 5,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000004": "Negro",
    "atr000000000005": "Brillante",
    "atr000000000003": "1/4 galón",
    "atr000000000009": "Estante P2"
   },
   "vexbiz_categoria": "Hogar y construcción > Pinturas",
   "activo": true,
   "creado_hace": 78,
   "restock_hace": null
  },
  {
   "id": "prod00000000010",
   "codigo": "7592010",
   "nombre": "Brocha 3\"",
   "marca": "Truper",
   "categoria": "cat000000000003",
   "precio_usd": 2.7,
   "costo_usd": 1.4,
   "aplica_iva": true,
   "stock": 30,
   "stock_min": 10,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "3\"",
    "atr000000000009": "Estante P1"
   },
   "vexbiz_categoria": "Hogar y construcción > Pinturas",
   "activo": true,
   "creado_hace": 69,
   "restock_hace": 30
  },
  {
   "id": "prod00000000011",
   "codigo": "7592011",
   "nombre": "Tubo PVC 1/2\" x 3 m",
   "marca": "Pavco",
   "categoria": "cat000000000004",
   "precio_usd": 3.4,
   "costo_usd": 2,
   "aplica_iva": true,
   "stock": 55,
   "stock_min": 20,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "1/2\" x 3 m",
    "atr000000000002": "PVC",
    "atr000000000009": "Patio"
   },
   "vexbiz_categoria": "Hogar y construcción > Plomería",
   "activo": true,
   "creado_hace": 60,
   "restock_hace": 2
  },
  {
   "id": "prod00000000012",
   "codigo": "7592012",
   "nombre": "Llave de paso 1/2\" bronce",
   "marca": "Grival",
   "categoria": "cat000000000004",
   "precio_usd": 8.9,
   "costo_usd": 5.5,
   "aplica_iva": true,
   "stock": 6,
   "stock_min": 4,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000001": "1/2\"",
    "atr000000000002": "Bronce",
    "atr000000000009": "Gaveta P4"
   },
   "vexbiz_categoria": "Hogar y construcción > Plomería",
   "activo": true,
   "creado_hace": 51,
   "restock_hace": 18
  },
  {
   "id": "prod00000000013",
   "codigo": "7592013",
   "nombre": "Pega PVC 1/32 galón",
   "marca": "Tangit",
   "categoria": "cat000000000004",
   "precio_usd": 4.6,
   "costo_usd": 2.8,
   "aplica_iva": true,
   "stock": 2,
   "stock_min": 6,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000003": "1/32 galón",
    "atr000000000009": "Estante P3"
   },
   "vexbiz_categoria": "Hogar y construcción > Plomería",
   "activo": true,
   "creado_hace": 42,
   "restock_hace": null
  },
  {
   "id": "prod00000000014",
   "codigo": "7592014",
   "nombre": "Cable THW 12 AWG por metro",
   "marca": "Cabel",
   "categoria": "cat000000000005",
   "precio_usd": 0.9,
   "costo_usd": 0.55,
   "aplica_iva": true,
   "stock": 300,
   "stock_min": 100,
   "unidad": "m",
   "foto": "",
   "atributos": {
    "atr000000000007": "12 AWG",
    "atr000000000002": "Cobre",
    "atr000000000004": "Negro",
    "atr000000000009": "Carrete 2"
   },
   "vexbiz_categoria": "Hogar y construcción > Electricidad",
   "activo": true,
   "creado_hace": 33,
   "restock_hace": 6
  },
  {
   "id": "prod00000000015",
   "codigo": "7592015",
   "nombre": "Bombillo LED 12 W luz blanca",
   "marca": "Sylvania",
   "categoria": "cat000000000005",
   "precio_usd": 2.4,
   "costo_usd": 1.3,
   "aplica_iva": true,
   "stock": 80,
   "stock_min": 25,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000006": "110/220 V",
    "atr000000000004": "Luz blanca",
    "atr000000000009": "Vitrina 3"
   },
   "vexbiz_categoria": "Hogar y construcción > Electricidad",
   "activo": true,
   "creado_hace": 24,
   "restock_hace": 10
  },
  {
   "id": "prod00000000016",
   "codigo": "7592016",
   "nombre": "Interruptor sencillo",
   "marca": "Bticino",
   "categoria": "cat000000000005",
   "precio_usd": 3.1,
   "costo_usd": 1.7,
   "aplica_iva": true,
   "stock": 22,
   "stock_min": 8,
   "unidad": "und",
   "foto": "",
   "atributos": {
    "atr000000000006": "110 V",
    "atr000000000004": "Blanco",
    "atr000000000009": "Gaveta E1"
   },
   "vexbiz_categoria": "Hogar y construcción > Electricidad",
   "activo": true,
   "creado_hace": 15,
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
