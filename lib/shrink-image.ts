/** Смалява снимка в браузъра. Прерисуването маха и метаданните, включително GPS. */
export async function shrinkImage(file: File, max: number, limit = Infinity): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw new Error(`„${file.name}“ не е снимка, която браузърът може да отвори.`); });
  const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (let q = 0.88; q > 0.3; q -= 0.14) {
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", q));
    if (blob && blob.size <= limit) return { blob, width: canvas.width, height: canvas.height };
  }
  throw new Error(`„${file.name}“ е твърде голяма.`);
}
