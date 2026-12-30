import { BadRequestException } from "@nestjs/common";
import type { Response } from "express";

export function validateFile(file: Express.Multer.File) {
  const data = file.buffer;
  const matches = (signature: string, offset = 0) =>
    data.subarray(offset, offset + signature.length / 2).toString("hex") ===
    signature;
  const types: Record<string, boolean> = {
    "video/mp4": matches("66747970", 4),
    "video/webm": matches("1a45dfa3"),
    "application/pdf": matches("255044462d"),
    "image/jpeg": matches("ffd8ff"),
    "image/png": matches("89504e470d0a1a0a"),
    "image/webp": matches("52494646") && matches("57454250", 8),
  };
  if (!types[file.mimetype])
    throw new BadRequestException("Format file tidak sesuai.");
  return file.mimetype.startsWith("video/")
    ? "Video"
    : file.mimetype === "application/pdf"
      ? "PDF"
      : "Gambar";
}
export function sendFile(
  res: Response,
  data: Uint8Array,
  mime: string,
  range?: string,
) {
  const size = data.length;
  res.set({
    "Content-Type": mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
  });
  if (!range) return res.end(data);
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return res.status(416).end();
  const start = match[1]
    ? Number(match[1])
    : Math.max(0, size - Number(match[2]));
  const end =
    match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start > end)
    return res
      .status(416)
      .set("Content-Range", "bytes */" + size)
      .end();
  return res
    .status(206)
    .set("Content-Range", "bytes " + start + "-" + end + "/" + size)
    .end(data.subarray(start, end + 1));
}
