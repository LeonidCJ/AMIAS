export async function rotateImageDataUrl(
  dataUrl: string,
  deltaDegrees: 90 | -90,
  fileName = 'voucher.jpg',
  mimeType = 'image/jpeg',
): Promise<{ dataUrl: string; file: File }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo leer la imagen para rotarla.'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalHeight || img.height;
  canvas.height = img.naturalWidth || img.width;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tu navegador no soporta la rotación de imágenes.');
  }

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((deltaDegrees * Math.PI) / 180);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);

  const outputMime = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
  const rotatedDataUrl = canvas.toDataURL(outputMime, 0.92);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('No se pudo exportar la imagen rotada.'))),
      outputMime,
      0.92,
    );
  });

  const file = new File([blob], fileName, { type: outputMime });
  return { dataUrl: rotatedDataUrl, file };
}
