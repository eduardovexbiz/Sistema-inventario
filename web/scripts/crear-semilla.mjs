// Datos de ejemplo de la tienda ficticia Morrocoy. Uso: node scripts/crear-semilla.mjs > src/data/semilla.json
const id = (p, n) => p + String(n).padStart(15 - p.length, "0");
const cats = [
  ["Aceites", "Vehículos > Lubricantes y aceites"],
  ["Filtros", "Vehículos > Repuestos > Filtros"],
  ["Encendido", "Vehículos > Repuestos > Encendido"],
  ["Líquidos", "Vehículos > Lubricantes y aceites > Líquidos"],
  ["Frenos", "Vehículos > Repuestos > Frenos"],
].map(([nombre, vexbiz], i) => ({ id: id("cat", i + 1), nombre, vexbiz }));
const atrDef = [
  ["Viscosidad", "lista", ["0W-20", "5W-30", "10W-30", "15W-40", "20W-50"], true],
  ["Tipo", "lista", ["Mineral", "Semisintético", "Sintético"], false],
  ["Presentación", "texto", [], true],
  ["Referencia", "texto", [], true],
  ["Compatibilidad", "texto", [], false],
  ["Norma", "texto", [], false],
  ["Ubicación", "texto", [], true],
  ["Importado", "si_no", [], false],
];
const atr = atrDef.map(([nombre, tipo, opciones, clave], i) => ({ id: id("atr", i + 1), nombre, tipo, opciones, clave, orden: i + 1 }));
const A = Object.fromEntries(atr.map((a) => [a.nombre, a.id]));
const C = Object.fromEntries(cats.map((c) => [c.nombre, c.id]));
const P = [
 ['7591001','Aceite 15W-40 mineral 1 L','Venoco','Aceites',6.5,4.1,48,12,'und',{Viscosidad:'15W-40',Tipo:'Mineral',Presentación:'1 litro',Ubicación:'Estante A2'}],
 ['7591002','Aceite 20W-50 semisintético 4 L','Inca','Aceites',24,16.5,9,10,'und',{Viscosidad:'20W-50',Tipo:'Semisintético',Presentación:'Galón 4 L',Ubicación:'Estante A3'}],
 ['7591003','Aceite 5W-30 sintético 1 L','Castrol','Aceites',11.8,7.9,22,8,'und',{Viscosidad:'5W-30',Tipo:'Sintético',Presentación:'1 litro',Norma:'API SP',Ubicación:'Estante A1',Importado:'Sí'}],
 ['7591004','Filtro de aceite PH3614','Fram','Filtros',5.2,3.0,31,10,'und',{Referencia:'PH3614',Compatibilidad:'Corolla, Yaris, Terios',Ubicación:'Gaveta F1',Importado:'Sí'}],
 ['7591005','Filtro de aire CA9482','Wix','Filtros',9.9,6.2,4,6,'und',{Referencia:'CA9482',Compatibilidad:'Aveo 1.6',Ubicación:'Gaveta F3'}],
 ['7591006','Bujía de iridio ILZKR7B11','NGK','Encendido',8.4,5.1,60,16,'und',{Referencia:'ILZKR7B11',Ubicación:'Vitrina 1',Importado:'Sí'}],
 ['7591007','Refrigerante verde 1 gal','Prestone','Líquidos',12.5,8.0,15,6,'und',{Presentación:'Galón',Ubicación:'Piso B'}],
 ['7591008','Líquido de frenos DOT 4 500 ml','Bosch','Líquidos',7.3,4.4,3,8,'und',{Norma:'DOT 4',Presentación:'500 ml',Ubicación:'Estante C1'}],
 ['7591009','Grasa multipropósito 500 g','Venoco','Líquidos',4.8,2.9,27,6,'und',{Norma:'NLGI 2',Presentación:'Pote 500 g',Ubicación:'Estante C2'}],
 ['7591010','Pastillas de freno delanteras','Bendix','Frenos',28,18,7,4,'juego',{Compatibilidad:'Hilux 2006 a 2015',Ubicación:'Gaveta D2'}],
 ['7591011','Aceite 10W-30 semisintético 1 L','PDV','Aceites',7.9,5.0,36,10,'und',{Viscosidad:'10W-30',Tipo:'Semisintético',Presentación:'1 litro',Ubicación:'Estante A2'}],
 ['7591012','Filtro de gasolina G3727','Fram','Filtros',6.7,3.8,12,5,'und',{Referencia:'G3727',Compatibilidad:'Corsa, Aveo, Spark',Ubicación:'Gaveta F2'}],
].map(([codigo,nombre,marca,cat,precio_usd,costo_usd,stock,stock_min,unidad,a],i)=>({
  id: id("prod", i + 1), codigo, nombre, marca, categoria: C[cat], precio_usd, costo_usd, aplica_iva: true,
  stock, stock_min, unidad, foto: "", atributos: Object.fromEntries(Object.entries(a).map(([k,v])=>[A[k],v])),
  vexbiz_categoria: cats.find(c=>c.nombre===cat).vexbiz, activo: true,
  // días desde que se agregó y desde el último restock (se convierten a fechas al cargar)
  creado_hace: [120, 95, 88, 75, 60, 52, 40, 33, 21, 14, 6, 2][i],
  restock_hace: [9, null, 15, 4, null, 22, 11, null, 30, 7, null, null][i] }));
const plantillas = [
  ["Aceites", ["Viscosidad", "Tipo", "Presentación", "Norma", "Ubicación"]],
  ["Filtros", ["Referencia", "Compatibilidad", "Ubicación", "Importado"]],
  ["Líquidos y grasas", ["Presentación", "Norma", "Ubicación"]],
  ["Repuestos", ["Referencia", "Compatibilidad", "Ubicación", "Importado"]],
].map(([nombre, as], i) => ({ id: id("plt", i + 1), nombre, atributos: as.map((n) => A[n]) }));
const tienda = { id: "tienda000000001", nombre: "Morrocoy", lema: "Lubricantes y Repuestos", rif: "J-50123456-7", telefono: "0414-555-0123", direccion: "Av. Principal, Tucacas", logo: "", color_primario: "#1d2127", color_acento: "#1f9e8f", color_alerta: "#d6405f", iva_pct: 16 };
const tasas = { bcv: 312.45, binance: 468.9 };
const out = { tienda, tasas, categorias: cats, atributos: atr, plantillas, productos: P };
process.stdout.write(JSON.stringify(out, null, 1));
