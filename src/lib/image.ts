import imageCompression from "browser-image-compression";
import { texts } from "../texts";

export class ImageTooBigError extends Error {
  constructor() { super(texts.order.tooBig); }
}

export async function compressForUpload(
  file: File,
  opts: { maxSize: number; type: "image/webp" | "image/jpeg" },
): Promise<File> {
  const out = await imageCompression(file, {
    maxWidthOrHeight: opts.maxSize, fileType: opts.type, initialQuality: 0.8, maxSizeMB: 1.5, useWebWorker: false,
  });
  if (out.size > 5 * 1024 * 1024) throw new ImageTooBigError();
  return out;
}
