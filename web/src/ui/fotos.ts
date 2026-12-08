// Reduce la foto en el propio teléfono antes de subirla: menos datos por el Wi-Fi
// y la base de datos de la PC no se llena de fotos de 5 MB.

export async function reducirFoto(archivo: File, ladoMax = 1200, calidad = 0.82): Promise<File> {
  const bmp = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, ladoMax / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * escala), h = Math.round(bmp.height * escala);
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const cx = cv.getContext("2d")!;
  cx.fillStyle = "#fff";
  cx.fillRect(0, 0, w, h);
  cx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob>((ok, mal) => cv.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo procesar la foto"))), "image/jpeg", calidad));
  const nombre = archivo.name.replace(/\.[^.]+$/, "") || "foto";
  return new File([blob], nombre + ".jpg", { type: "image/jpeg" });
}
