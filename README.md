# Sistema de inventario

Inventario y caja para tiendas pequeñas. Corre en una PC con Windows de la tienda, y los teléfonos del mismo Wi-Fi entran desde el navegador.

## Con qué está hecho

- **Lenguaje:** TypeScript (JavaScript con tipos) para la app.
- **App (lo que se ve):** React + Vite + Tailwind CSS, en la carpeta `web/`.
- **Servidor y base de datos:** [PocketBase](https://pocketbase.io), un solo programa `pocketbase.exe` con base de datos SQLite, en la carpeta `pocketbase/`. Las reglas y la ruta de cobro están en JavaScript dentro de `pb_migrations/` y `pb_hooks/`.

No hay que instalar nada más en la PC de la tienda: ni Node, ni base de datos aparte, ni internet.

## Probar sin instalar nada

- Vista previa con datos de ejemplo: el archivo `demo-sin-servidor.html` del paquete (ver abajo) se abre con doble clic. Los cambios quedan guardados en ese navegador.

## Instalar en una tienda (Windows)

1. En GitHub, pestaña **Actions** → último "Paquete para Windows" → descargar **inventario-windows**.
2. Descomprimir la carpeta `inventario` en la PC de la tienda, por ejemplo en `C:\inventario`.
3. Doble clic en `iniciar.bat`. Se abre una ventana negra que no se debe cerrar.
4. En esa PC abrir `http://localhost:8090`. En los teléfonos: `http://IP-DE-LA-PC:8090` (la IP se ve con `ipconfig`).
5. Cuenta de demostración: `dueno@demo.local` / `demo12345`. **Cambiar la clave** al instalar.
6. Panel de administración de PocketBase (crear usuarios, ver datos): `http://localhost:8090/_/`. La primera vez pide crear la cuenta de administrador.

Para una tienda real sin los datos de Morrocoy, borrar `pb_migrations/1765000001_datos_ejemplo.js` antes del primer arranque.

## Datos (Fase 0)

| Colección | Qué guarda |
|---|---|
| `users` | Cuentas con rol: dueño, encargado o cajero |
| `tienda` | Nombre, logo, colores, RIF, IVA |
| `tasas` | Historial de tasas BCV y Binance |
| `categorias` | Categorías de la tienda y su equivalente en la taxonomía Vexbiz |
| `atributos` | Atributos que crea la tienda (cada uno es una columna más) |
| `productos` | Código, precios en USD, IVA, stock, foto y valores de atributos |
| `ventas` | Notas de entrega con sus líneas, totales y tasas del momento |
| `movimientos` | Cada cambio de stock (ventas, entradas, ajustes) |

Permisos: el cajero vende y consulta; el encargado además edita productos y tasas; el dueño hace todo y crea las cuentas. Las ventas solo se crean por `POST /api/caja/cobrar`, que descuenta el stock en una sola transacción y usa los precios del servidor.

## Pantallas

- **Inicio:** ventas del día, tickets, stock bajo, ventas de la semana, más vendidos, tasas editables y últimas ventas.
- **Productos:** búsqueda, categorías, vista en lista o cuadrícula. En teléfono la lista muestra foto, nombre, USD, Bs BCV, Bs BCV con IVA y atributos clave, sin scroll lateral.
- **Ficha:** precios en USD, BCV y Binance con y sin IVA, existencia, atributos y edición (incluye "+ Atributo").
- **Caja:** pensada para lector de código de barras y teclado. `Ctrl K` buscar, `F2` cobrar, `F8` vaciar, `Alt 1..6` método de pago, `Enter` confirmar. Genera la nota de entrega para WhatsApp, correo o impresión.
- **Ajustes:** logo (los colores de la app se calculan solos a partir del logo), datos de la tienda e IVA.

## Para programadores

```bash
cd web && npm install
npm run dev          # app en modo desarrollo (necesita PocketBase corriendo en :8090)
npm run build        # compila a pocketbase/pb_public
npm run build:demo   # un solo HTML con datos de ejemplo en web/dist-demo
cd ../pocketbase && ./pocketbase serve
```
