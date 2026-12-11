"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { createPdfUpload } from "./actions";

const BUCKET = "digital-files";

/**
 * PDF del libro digital gratuito. Se sube directo al bucket privado con una URL firmada;
 * el formulario recibe la ruta en el campo oculto "downloadFile".
 */
export default function PdfUpload({
  initialPath,
  previewUrl,
  onChange,
  onUploadingChange,
}: {
  initialPath: string | null;
  /** URL firmada del PDF guardado, para revisarlo desde el panel. */
  previewUrl?: string | null;
  onChange?: (path: string | null) => void;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const [path, setPathState] = useState<string | null>(initialPath);
  const setPath = (next: string | null) => {
    setPathState(next);
    onChange?.(next);
  };
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => onUploadingChange?.(uploading), [uploading, onUploadingChange]);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const upload = await createPdfUpload(file.type, file.size);
      if ("error" in upload) {
        setError(upload.error ?? "No se pudo subir.");
        return;
      }
      const { error: uploadError } = await supabaseBrowser.storage
        .from(BUCKET)
        .uploadToSignedUrl(upload.path, upload.token, file, { contentType: "application/pdf" });
      if (uploadError) throw uploadError;
      setPath(upload.path);
      setFileName(file.name);
    } catch (err) {
      console.error("❌ Error subiendo PDF:", err);
      setError(`${file.name}: no se pudo subir.`);
    } finally {
      setUploading(false);
    }
  };

  const isSaved = path !== null && path === initialPath;

  return (
    <div className="space-y-3 text-sm">
      <input type="hidden" name="downloadFile" value={path ?? ""} />

      <p className="text-gray-600">
        Si subes un PDF, el producto queda como <strong>libro digital gratuito</strong>: en la tienda aparece
        &quot;Gratis&quot; y en lugar del carrito se pide nombre y correo para enviar el enlace de descarga.
      </p>

      {path ? (
        <div className="flex flex-wrap items-center gap-3 border rounded-md p-3 bg-gray-50">
          <span className="font-medium">📄 {fileName ?? "PDF cargado"}</span>
          {isSaved && previewUrl && (
            <a href={previewUrl} target="_blank" rel="noreferrer" className="underline">
              Abrir
            </a>
          )}
          {!isSaved && <span className="text-xs text-gray-500">Se guarda al guardar el producto</span>}
          <button type="button" onClick={() => setPath(null)} className="ml-auto text-red-600 hover:underline">
            Quitar PDF
          </button>
        </div>
      ) : null}

      <label className="inline-block border rounded-md px-4 py-2 cursor-pointer hover:bg-gray-100">
        {uploading ? "Subiendo..." : path ? "Reemplazar PDF" : "Subir PDF"}
        <input type="file" accept="application/pdf" onChange={handleFile} disabled={uploading} className="hidden" />
      </label>
      <span className="block text-xs text-gray-500">Máximo 50 MB.</span>

      {error && <p className="text-red-600">{error}</p>}
    </div>
  );
}
