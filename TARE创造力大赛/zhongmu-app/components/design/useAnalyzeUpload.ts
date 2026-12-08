"use client";

import { useRef, useState } from "react";
import type { SampleNotice } from "@/data/samples";

/**
 * 共享上传 hook——所有三个角色都能调用同一个 API
 * 返回 preview 状态 + uploading + error + handleUpload
 */
export function useAnalyzeUpload(
  onResult: (notice: SampleNotice) => void
) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [imgMeta, setImgMeta] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<File | null>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    fileRef.current = f;
    setImgUrl(URL.createObjectURL(f));
    setImgMeta(`${f.name} · ${(f.size / 1024).toFixed(0)} KB`);
    setUploadError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", f);
      const resp = await fetch("/api/analyze", {
        method: "POST",
        body: fd,
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json.ok) {
        throw new Error(json.message ?? `服务器返回 ${resp.status}`);
      }
      const result = json.notice as SampleNotice;
      onResult(result);
    } catch (err) {
      setUploadError(
        (err as Error).message || "分析失败，请检查后端是否已启动"
      );
    } finally {
      setUploading(false);
    }
  }

  function clear() {
    if (imgUrl) URL.revokeObjectURL(imgUrl);
    setImgUrl(null);
    setImgMeta("");
    setUploadError(null);
    fileRef.current = null;
  }

  return {
    imgUrl,
    imgMeta,
    uploading,
    uploadError,
    handleUpload,
    clear,
  };
}
