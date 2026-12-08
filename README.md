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
5. Cuentas de demostración: dueño `dueno@demo.local` / `demo12345` y cajero `caja@demo.local` / `caja12345`. **Cambiar las claves** al instalar. El dueño crea más cuentas en Ajustes → Usuarios.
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
| `plantillas` | Grupos de atributos por tipo de producto (Aceites, Filtros…) |
| `productos` | Código, precios en USD, IVA, stock, foto, valores de atributos, fecha de agregado (automática) y último restock (opcional) |
| `ventas` | Notas de entrega con sus líneas, totales y tasas del momento |
| `movimientos` | Cada cambio de stock (ventas, entradas, ajustes) |

Permisos: el cajero vende y consulta; el encargado además edita productos y tasas; el dueño hace todo y crea las cuentas. Las ventas solo se crean por `POST /api/caja/cobrar`, que descuenta el stock en una sola transacción y usa los precios del servidor.

## Pantallas

- **Entrar:** cada equipo o teléfono nuevo pide correo y clave; la sesión queda abierta hasta tocar Salir.
- **Inicio:** ventas del día, tickets, stock bajo, ventas de la semana, más vendidos, tasas editables y últimas ventas. Ventas y Tickets abren la pantalla de Ventas.
- **Productos:** búsqueda, categorías, vista en lista o cuadrícula, orden (más vendidos, precio, recientes, último restock, existencia) y filtros (marca, existencia, rango de precio, atributo).
- **Ficha:** precios en USD, BCV y Binance con y sin IVA, existencia, atributos, fechas de agregado y restock. Editar y Duplicar.
- **Editar producto:** foto con la cámara del teléfono (se reduce a 1200 px y se guarda en la PC de la tienda; las listas usan miniaturas), plantillas de atributos, quitar atributos con la ×, agregar existentes o crear nuevos, y guardar el grupo como plantilla.
- **Caja:** pensada para lector de código de barras y teclado. `Ctrl K` buscar, `F2` cobrar, `F8` vaciar, `Alt 1..6` método de pago, `Enter` confirmar. Genera la nota de entrega para WhatsApp, correo o impresión.
- **Ventas:** un día a la vez: total en USD y Bs, IVA, tickets, ticket promedio, totales por método de pago y cada venta con su ticket.
- **Ajustes (solo dueño):** logo (los colores se calculan solos), paletas sugeridas, datos de la tienda, IVA, usuarios, atributos y plantillas.
- **Modo claro u oscuro:** en el menú de cada equipo (automático, claro u oscuro).

## Para programadores

```bash
cd web && npm install
npm run dev          # app en modo desarrollo (necesita PocketBase corriendo en :8090)
npm run build        # compila a pocketbase/pb_public
npm run build:demo   # un solo HTML con datos de ejemplo en web/dist-demo
cd ../pocketbase && ./pocketbase serve
```

## Prototipo: Autoservicios JIC

Esta rama tiene los datos de ejemplo, el logo y los colores de Autoservicios JIC (lubricantes y repuestos).
Se publica sola en https://eduardovexbiz.github.io/Sistema-inventario/jic/ cada vez que se sube un cambio a la rama.
