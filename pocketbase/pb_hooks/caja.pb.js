/// <reference path="../pb_data/types.d.ts" />
// Cobrar en caja: registra la venta, descuenta stock y guarda los movimientos,
// todo en una sola transacción. Si algo falla, no se guarda nada.
// Los precios se toman del servidor, no de lo que mande el navegador.

routerAdd("POST", "/api/caja/cobrar", (e) => {
  const body = e.requestInfo().body || {};
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) throw new BadRequestError("El ticket está vacío.");

  let venta;
  $app.runInTransaction((tx) => {
    const tienda = tx.findRecordsByFilter("tienda", "id != ''", "", 1, 0)[0];
    const ivaPct = tienda ? tienda.getFloat("iva_pct") : 16;
    const tasa = (fuente) => {
      const r = tx.findRecordsByFilter("tasas", "fuente = {:f}", "-created", 1, 0, { f: fuente });
      return r.length ? r[0].getFloat("valor") : 0;
    };

    let subtotal = 0, iva = 0;
    const lineas = [];
    for (const it of items) {
      const cantidad = Math.floor(Number(it.cantidad));
      if (!(cantidad > 0)) throw new BadRequestError("Cantidad inválida.");
      const p = tx.findRecordById("productos", String(it.producto));
      const stock = p.getFloat("stock");
      if (stock < cantidad) throw new BadRequestError(`Sin existencia suficiente de ${p.getString("nombre")} (quedan ${stock}).`);
      p.set("stock", stock - cantidad);
      tx.save(p);
      const precio = p.getFloat("precio_usd");
      const aplica = p.getBool("aplica_iva");
      subtotal += precio * cantidad;
      if (aplica) iva += (precio * cantidad * ivaPct) / 100;
      lineas.push({ producto: p.id, codigo: p.getString("codigo"), nombre: p.getString("nombre"), cantidad, precio_usd: precio, aplica_iva: aplica });
    }
    const red = (v) => Math.round(v * 100) / 100;

    const ultima = tx.findRecordsByFilter("ventas", "id != ''", "-numero", 1, 0);
    const numero = ultima.length ? ultima[0].getInt("numero") + 1 : 1001;

    venta = new Record(tx.findCollectionByNameOrId("ventas"));
    venta.set("numero", numero);
    venta.set("cliente", String(body.cliente || "Cliente de contado"));
    venta.set("telefono", String(body.telefono || ""));
    venta.set("correo", String(body.correo || ""));
    venta.set("metodo_pago", String(body.metodo_pago || "efectivo_usd"));
    venta.set("items", lineas);
    venta.set("subtotal_usd", red(subtotal));
    venta.set("iva_usd", red(iva));
    venta.set("total_usd", red(subtotal) + red(iva));
    venta.set("tasa_bcv", tasa("bcv"));
    venta.set("tasa_binance", tasa("binance"));
    venta.set("cajero", e.auth.id);
    venta.set("cajero_nombre", e.auth.getString("name") || e.auth.email());
    tx.save(venta);

    const movs = tx.findCollectionByNameOrId("movimientos");
    for (const l of lineas) {
      const m = new Record(movs);
      m.set("producto", l.producto);
      m.set("tipo", "venta");
      m.set("cantidad", -l.cantidad);
      m.set("venta", venta.id);
      m.set("usuario", e.auth.id);
      tx.save(m);
    }
  });

  return e.json(200, venta);
}, $apis.requireAuth("users"));
