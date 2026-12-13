/** Convert locally to a bounded PNG accepted by workspace and contract storage. */
export async function prepareClientLogo(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || !file.size || file.size > 8 * 1024 * 1024)
    throw new Error("Choose a PNG, JPG or WebP under 8 MB.");
  let image: ImageBitmap | HTMLImageElement;
  let release = () => {};
  try {
    if (typeof createImageBitmap !== "function") throw new Error("Image bitmap unavailable");
    const bitmap = await createImageBitmap(file);
    image = bitmap;
    release = () => bitmap.close();
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const element = new Image();
      await new Promise<void>((resolve, reject) => {
        element.onload = () => resolve();
        element.onerror = () => reject(new Error("Could not open the image. Try another PNG, JPG or WebP."));
        element.src = url;
      });
      image = element;
      release = () => URL.revokeObjectURL(url);
    } catch (error) { URL.revokeObjectURL(url); throw error; }
  }
  try {
    const width = image.width, height = image.height;
    if (!width || !height || width * height > 25_000_000) throw new Error("Image dimensions are too large. Choose a smaller image.");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image processing is unavailable in this browser.");
    const initial = Math.min(1, 480 / width, 300 / height);
    // PNG keeps transparency. Downscale detailed images until they fit the existing
    // storage limit instead of silently rejecting many ordinary photographs/logos.
    for (let scale = initial, attempt = 0; attempt < 10; attempt++, scale *= .75) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = canvas.toDataURL("image/png");
      if (png.startsWith("data:image/png;base64,iVBORw0KGgo") && png.length <= 48000) return png;
    }
    throw new Error("Could not reduce this image enough. Try a simpler or smaller PNG, JPG or WebP.");
  } finally { release(); }
}
