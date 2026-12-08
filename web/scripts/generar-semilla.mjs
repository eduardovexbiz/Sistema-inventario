// Convierte src/data/semilla.json en una migración de PocketBase con los datos de ejemplo.
// Uso: node scripts/generar-semilla.mjs
import { readFileSync, writeFileSync } from "node:fs";

const s = JSON.parse(readFileSync(new URL("../src/data/semilla.json", import.meta.url)));
const js = `/// <reference path="../pb_data/types.d.ts" />
// Datos de ejemplo (tienda ficticia Morrocoy). Generado por web/scripts/generar-semilla.mjs.
// Para una tienda real: borra este archivo antes del primer arranque y carga sus datos.

const SEMILLA = ${JSON.stringify(s, null, 1)};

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
    for (const p of SEMILLA.productos) guardar("productos", p);

    // Cuenta del dueño para la demo. Cambia la clave al instalar en una tienda.
    const u = new Record(app.findCollectionByNameOrId("users"));
    u.setEmail("dueno@demo.local");
    u.setPassword("demo12345");
    u.setVerified(true);
    u.set("name", "Carmen");
    u.set("rol", "dueno");
    app.save(u);
  },
  (app) => {
    for (const c of ["productos", "atributos", "categorias", "tasas", "tienda"]) {
      for (const r of app.findAllRecords(c)) app.delete(r);
    }
    try { app.delete(app.findAuthRecordByEmail("users", "dueno@demo.local")); } catch (_) {}
  },
);
`;
writeFileSync(new URL("../../pocketbase/pb_migrations/1765000001_datos_ejemplo.js", import.meta.url), js);
console.log("Migración de datos de ejemplo generada.");
