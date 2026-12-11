"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { GalleryImage } from "@/types/product";
import { createImageUpload } from "./actions";

const BUCKET = "product-images";

/**
 * Lista de imágenes del producto. La primera es la portada; el resto forman la galería.
 * El valor se envía al formulario como JSON en el campo oculto "images".
 */
export default function ImageManager({
  initial,
  onUploadingChange,
}: {
  initial: GalleryImage[];
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const [images, setImages] = useState<GalleryImage[]>(initial);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => onUploadingChange?.(uploading > 0), [uploading, onUploadingChange]);

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    setError(null);
    setUploading((n) => n + files.length);

    for (const file of files) {
      try {
        const upload = await createImageUpload(file.type, file.size);
        if ("error" in upload) {
          setError(`${file.name}: ${upload.error}`);
          continue;
        }
        const { error: uploadError } = await supabaseBrowser.storage
          .from(BUCKET)
          .uploadToSignedUrl(upload.path, upload.token, file, { contentType: file.type });
        if (uploadError) throw uploadError;

        setImages((prev) => [...prev, { src: upload.publicUrl, title: "" }]);
      } catch (err) {
        console.error("❌ Error subiendo imagen:", err);
        setError(`${file.name}: no se pudo subir.`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const move = (from: number, to: number) =>
    setImages((prev) => {
      const next = [...prev];
      const [img] = next.splice(from, 1);
      next.splice(to, 0, img);
      return next;
    });

  const setTitle = (index: number, title: string) =>
    setImages((prev) => prev.map((img, i) => (i === index ? { ...img, title } : img)));

  const remove = (index: number) => setImages((prev) => prev.filter((_, i) => i !== index));

  return (
    <div>
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      {images.length > 0 && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
          {images.map((img, i) => (
            <li key={img.src} className="border rounded-lg bg-white p-2 flex flex-col gap-2">
              <div className="relative">
                <img src={img.src} alt={img.title || ""} className="w-full aspect-[3/4] object-cover rounded" />
                {i === 0 && (
                  <span className="absolute top-1 left-1 bg-black text-white text-xs px-2 py-0.5 rounded">Portada</span>
                )}
              </div>
              <input
                value={img.title ?? ""}
                onChange={(e) => setTitle(i, e.target.value)}
                placeholder="Título (opcional)"
                className="border rounded p-1 text-sm"
              />
              <div className="flex justify-between text-sm">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="border rounded px-2 disabled:opacity-30" aria-label="Mover antes">←</button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} className="border rounded px-2 disabled:opacity-30" aria-label="Mover después">→</button>
                  {i !== 0 && (
                    <button type="button" onClick={() => move(i, 0)} className="border rounded px-2">Portada</button>
                  )}
                </div>
                <button type="button" onClick={() => remove(i)} className="text-red-600 hover:underline">Quitar</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <label className="inline-flex items-center gap-2 border border-dashed rounded-md px-4 py-2 cursor-pointer hover:bg-gray-100 text-sm">
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFiles} className="hidden" />
        {uploading > 0 ? `Subiendo ${uploading}...` : "+ Subir imágenes"}
      </label>
      <p className="text-xs text-gray-500 mt-1">JPG, PNG o WebP de hasta 5 MB. La primera imagen es la portada.</p>
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
    </div>
  );
}
