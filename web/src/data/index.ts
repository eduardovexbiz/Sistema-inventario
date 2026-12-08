import { crearDemo } from "./demo";
import { crearServidor } from "./servidor";

export const backend = import.meta.env.VITE_MODO === "demo" ? crearDemo() : crearServidor();
