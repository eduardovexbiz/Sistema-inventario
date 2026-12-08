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
`;
writeFileSync(new URL("../../pocketbase/pb_migrations/1765000001_datos_ejemplo.js", import.meta.url), js);
console.log("Migración de datos de ejemplo generada.");
