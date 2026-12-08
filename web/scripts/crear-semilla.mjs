// Datos de ejemplo del prototipo de Ferretería Infinito. Uso: node scripts/crear-semilla.mjs > src/data/semilla.json
const id = (p, n) => p + String(n).padStart(15 - p.length, "0");
const cats = [
  ["Herramientas", "Hogar y construcción > Herramientas"],
  ["Tornillería", "Hogar y construcción > Ferretería > Tornillería"],
  ["Pintura", "Hogar y construcción > Pinturas"],
  ["Plomería", "Hogar y construcción > Plomería"],
  ["Electricidad", "Hogar y construcción > Electricidad"],
].map(([nombre, vexbiz], i) => ({ id: id("cat", i + 1), nombre, vexbiz }));
const atrDef = [
  ["Medida", "texto", [], true],
  ["Material", "lista", ["Acero", "Acero galvanizado", "Bronce", "PVC", "Cobre", "Madera"], false],
  ["Presentación", "texto", [], true],
  ["Color", "texto", [], true],
  ["Acabado", "lista", ["Mate", "Satinado", "Brillante"], false],
  ["Voltaje", "lista", ["110 V", "220 V", "110/220 V"], false],
  ["Calibre", "texto", [], false],
  ["Garantía", "texto", [], false],
  ["Ubicación", "texto", [], true],
];
const atr = atrDef.map(([nombre, tipo, opciones, clave], i) => ({ id: id("atr", i + 1), nombre, tipo, opciones, clave, orden: i + 1 }));
const A = Object.fromEntries(atr.map((a) => [a.nombre, a.id]));
const C = Object.fromEntries(cats.map((c) => [c.nombre, c.id]));
const P = [
 ['7592001','Martillo de uña 16 oz','Truper','Herramientas',9.5,5.8,18,5,'und',{Material:'Acero',Garantía:'1 año',Ubicación:'Pasillo 1'}],
 ['7592002','Juego de destornilladores 6 piezas','Stanley','Herramientas',14.9,9.2,7,4,'juego',{Material:'Acero',Garantía:'De por vida',Ubicación:'Vitrina 2'}],
 ['7592003','Cinta métrica 5 m','Truper','Herramientas',6.2,3.6,25,8,'und',{Medida:'5 m',Ubicación:'Mostrador'}],
 ['7592004','Taladro percutor 1/2" 650 W','Black+Decker','Herramientas',58,41,3,2,'und',{Voltaje:'110 V',Garantía:'1 año',Ubicación:'Vitrina 1'}],
 ['7592005','Tornillo autorroscante 1" caja x100','Fix','Tornillería',4.3,2.4,40,10,'caja',{Medida:'1"',Material:'Acero galvanizado',Presentación:'Caja x100',Ubicación:'Gaveta T3'}],
 ['7592006','Clavo de acero 2" kg','Fix','Tornillería',3.8,2.1,9,10,'kg',{Medida:'2"',Material:'Acero',Presentación:'Por kilo',Ubicación:'Gaveta T1'}],
 ['7592007','Taco plástico 1/4" bolsa x50','Fix','Tornillería',1.9,0.9,60,15,'bolsa',{Medida:'1/4"',Presentación:'Bolsa x50',Ubicación:'Gaveta T5'}],
 ['7592008','Pintura de caucho blanco galón','Montana','Pintura',22,15,14,6,'galón',{Color:'Blanco',Acabado:'Mate',Presentación:'Galón',Ubicación:'Depósito A'}],
 ['7592009','Esmalte sintético negro 1/4 galón','Sherwin Williams','Pintura',9.8,6.3,4,5,'und',{Color:'Negro',Acabado:'Brillante',Presentación:'1/4 galón',Ubicación:'Estante P2'}],
 ['7592010','Brocha 3"','Truper','Pintura',2.7,1.4,30,10,'und',{Medida:'3"',Ubicación:'Estante P1'}],
 ['7592011','Tubo PVC 1/2" x 3 m','Pavco','Plomería',3.4,2.0,55,20,'und',{Medida:'1/2" x 3 m',Material:'PVC',Ubicación:'Patio'}],
 ['7592012','Llave de paso 1/2" bronce','Grival','Plomería',8.9,5.5,6,4,'und',{Medida:'1/2"',Material:'Bronce',Ubicación:'Gaveta P4'}],
 ['7592013','Pega PVC 1/32 galón','Tangit','Plomería',4.6,2.8,2,6,'und',{Presentación:'1/32 galón',Ubicación:'Estante P3'}],
 ['7592014','Cable THW 12 AWG por metro','Cabel','Electricidad',0.9,0.55,300,100,'m',{Calibre:'12 AWG',Material:'Cobre',Color:'Negro',Ubicación:'Carrete 2'}],
 ['7592015','Bombillo LED 12 W luz blanca','Sylvania','Electricidad',2.4,1.3,80,25,'und',{Voltaje:'110/220 V',Color:'Luz blanca',Ubicación:'Vitrina 3'}],
 ['7592016','Interruptor sencillo','Bticino','Electricidad',3.1,1.7,22,8,'und',{Voltaje:'110 V',Color:'Blanco',Ubicación:'Gaveta E1'}],
].map(([codigo,nombre,marca,cat,precio_usd,costo_usd,stock,stock_min,unidad,a],i)=>({
  id: id("prod", i + 1), codigo, nombre, marca, categoria: C[cat], precio_usd, costo_usd, aplica_iva: true,
  stock, stock_min, unidad, foto: "", atributos: Object.fromEntries(Object.entries(a).map(([k,v])=>[A[k],v])),
  vexbiz_categoria: cats.find(c=>c.nombre===cat).vexbiz, activo: true,
  // días desde que se agregó y desde el último restock (se convierten a fechas al cargar)
  creado_hace: 150 - i * 9,
  restock_hace: [12, null, 5, 20, 3, null, 8, 15, null, 30, 2, 18, null, 6, 10, null][i] }));
const plantillas = [
  ["Herramientas", ["Material", "Medida", "Voltaje", "Garantía", "Ubicación"]],
  ["Tornillería", ["Medida", "Material", "Presentación", "Ubicación"]],
  ["Pintura", ["Color", "Acabado", "Presentación", "Ubicación"]],
  ["Plomería", ["Medida", "Material", "Presentación", "Ubicación"]],
  ["Electricidad", ["Voltaje", "Calibre", "Color", "Ubicación"]],
].map(([nombre, as], i) => ({ id: id("plt", i + 1), nombre, atributos: as.map((n) => A[n]) }));
const tienda = { id: "tienda000000001", nombre: "Ferretería Infinito", lema: "Todo para construir", rif: "J-40123456-1", telefono: "0414-555-0188", direccion: "Calle Comercio, local 3", logo: "", color_primario: "#1c1f26", color_acento: "#f07c1e", color_alerta: "#d63c3c", iva_pct: 16 };
const tasas = { bcv: 312.45, binance: 468.9 };
const out = { tienda, tasas, categorias: cats, atributos: atr, plantillas, productos: P };
process.stdout.write(JSON.stringify(out, null, 1));
