import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { AppError } from "./errors";

/** Vercel funksiyalarının 4.5 MB sorğu limitinə görə. */
export const MAX_UPLOAD = 4 * 1024 * 1024;

interface StorageDriver {
  save(name: string, body: Buffer): Promise<string>;
}

const uploadDir = () => path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || "./uploads");

const local: StorageDriver = {
  async save(name, body) {
    if (process.env.VERCEL)
      throw new AppError("Vercel-də STORAGE_DRIVER üçün s3 və ya cloudinary seçin.", 500);
    await mkdir(uploadDir(), { recursive: true });
    await writeFile(path.join(uploadDir(), name), body);
    return `/uploads/${name}`;
  },
};

const s3: StorageDriver = {
  async save(name, body) {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.S3_ENDPOINT),
      credentials: {
        accessKeyId: required("S3_ACCESS_KEY_ID"),
        secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
      },
    });
    const Key = `products/${name}`;
    await client.send(
      new PutObjectCommand({
        Bucket: required("S3_BUCKET"),
        Key,
        Body: body,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return `${required("S3_PUBLIC_URL").replace(/\/$/, "")}/${Key}`;
  },
};

const cloudinary: StorageDriver = {
  async save(name, body) {
    const params = {
      folder: "gamesense",
      public_id: name.replace(/\.webp$/, ""),
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const toSign = Object.entries(params)
      .map(([k, v]) => `${k}=${v}`)
      .join("&");
    const form = new FormData();
    for (const [k, v] of Object.entries(params)) form.set(k, v);
    form.set("api_key", required("CLOUDINARY_API_KEY"));
    form.set(
      "signature",
      createHash("sha1")
        .update(toSign + required("CLOUDINARY_API_SECRET"))
        .digest("hex"),
    );
    form.set("file", new Blob([new Uint8Array(body)], { type: "image/webp" }), name);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${required("CLOUDINARY_CLOUD_NAME")}/image/upload`,
      { method: "POST", body: form },
    );
    if (!res.ok) throw new Error(`Cloudinary ${res.status}: ${await res.text()}`);
    return ((await res.json()) as { secure_url: string }).secure_url;
  },
};

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} mühit dəyişəni yazılmayıb`);
  return v;
}

/**
 * Fayl tipinə və ada etibar edilmir: şəkil sharp ilə açılıb yenidən WebP kimi kodlanır.
 * Beləliklə SVG/HTML hiylələri, EXIF məlumatı və zərərli məzmun atılır.
 */
export async function storeImage(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD) throw new AppError("Şəkil 4 MB-dan böyük olmamalıdır.", 413);
  let output: Buffer;
  try {
    const input = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await input.metadata();
    if (!format || !["jpeg", "png", "webp", "heif"].includes(format)) throw new Error("format");
    output = await input
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    throw new AppError("Yalnız JPG, PNG, WebP və ya AVIF şəkil yükləyin.", 415);
  }
  const driver = { local, s3, cloudinary }[process.env.STORAGE_DRIVER || "local"];
  if (!driver) throw new Error("STORAGE_DRIVER yanlışdır");
  return driver.save(`${randomUUID()}.webp`, output);
}

export async function readLocalImage(name: string): Promise<Buffer | null> {
  if (!/^[0-9a-f-]{36}\.webp$/.test(name)) return null;
  return readFile(path.join(uploadDir(), name)).catch(() => null);
}
