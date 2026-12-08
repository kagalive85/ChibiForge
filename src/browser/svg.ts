/**
 * Browser-only image export adapters.
 * Keep Blob, URL, Canvas, and document access out of the platform-neutral engine.
 */
function downloadBlob(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}

export function downloadSvg(svg: string, filename: string): void {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  downloadBlob(blob, filename);
}

/**
 * Rasterizes an already-rendered SVG at a configurable multiplier.
 * The SVG's intrinsic dimensions are preserved; scale increases pixel density.
 */
export async function downloadSvgAsPng(
  svg: string,
  filename: string,
  scale = 2,
): Promise<void> {
  if (!Number.isFinite(scale) || scale <= 0 || scale > 4) {
    throw new RangeError("PNG export scale must be greater than zero and at most four.");
  }

  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const bitmap = await createImageBitmap(svgBlob);

  try {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");

    if (context === null) {
      throw new Error("The browser could not create a 2D canvas context.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob === null) {
            reject(new Error("The browser could not encode the PNG image."));
            return;
          }

          resolve(blob);
        },
        "image/png",
      );
    });

    downloadBlob(pngBlob, filename);
  } finally {
    bitmap.close();
  }
}
