/**
 * Dual-size browser-side WebP compression prior to Supabase Storage upload:
 *   - Full view:  max 1600px longest side (quality 0.80) for Lightbox viewing
 *   - Thumbnail:  max 500px longest side  (quality 0.76) for fast 4G mobile grids
 */

export interface WebpVariant {
  file: File;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  bytes: number;
}

export interface DualWebpResult {
  full: WebpVariant;
  thumb: WebpVariant;
  originalBytes: number;
  savedPercent: number;
  thumbSavedPercent: number;
}

function toSafeBaseName(name: string): string {
  const withoutExt = name.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 44);
  return slug || "campus-photo";
}

async function encodeVariant(
  bitmap: ImageBitmap,
  baseName: string,
  suffix: string,
  maxDimension: number,
  quality: number
): Promise<WebpVariant> {
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize canvas 2D context for WebP compression.");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (!result) reject(new Error("WebP encoding failed in this browser."));
        else resolve(result);
      },
      "image/webp",
      quality
    );
  });

  const fileName = `${baseName}${suffix}.webp`;
  const file = new File([blob], fileName, { type: "image/webp" });
  const previewUrl = URL.createObjectURL(blob);

  return {
    file,
    blob,
    previewUrl,
    width,
    height,
    bytes: blob.size,
  };
}

export async function compressImageToDualWebp(
  input: File,
  options: {
    fullMaxDimension?: number;
    fullQuality?: number;
    thumbMaxDimension?: number;
    thumbQuality?: number;
  } = {}
): Promise<DualWebpResult> {
  const baseName = `${toSafeBaseName(input.name)}-${Date.now().toString(36)}`;
  const bitmap = await createImageBitmap(input);

  try {
    const [full, thumb] = await Promise.all([
      encodeVariant(
        bitmap,
        baseName,
        "",
        options.fullMaxDimension ?? 1600,
        options.fullQuality ?? 0.8
      ),
      encodeVariant(
        bitmap,
        baseName,
        "-thumb",
        options.thumbMaxDimension ?? 500,
        options.thumbQuality ?? 0.76
      ),
    ]);

    const savedPercent =
      input.size > 0 ? Math.max(0, Math.round((1 - full.bytes / input.size) * 100)) : 0;
    const thumbSavedPercent =
      input.size > 0 ? Math.max(0, Math.round((1 - thumb.bytes / input.size) * 100)) : 0;

    return {
      full,
      thumb,
      originalBytes: input.size,
      savedPercent,
      thumbSavedPercent,
    };
  } finally {
    bitmap.close();
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function slugifySegment(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "event"
  );
}
