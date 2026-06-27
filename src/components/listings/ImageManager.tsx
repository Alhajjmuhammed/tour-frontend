"use client";
import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listingsApi } from "@/lib/api";
import { Upload, Trash2, Star, Loader2, ImagePlus, X } from "lucide-react";
import Image from "next/image";

interface ListingImage {
  id: string;
  image: string;
  image_url: string | null;
  caption: string;
  is_primary: boolean;
  order: number;
}

interface Props {
  listingType: "hotel" | "tour_operator" | "restaurant" | "tour_package";
  listingId: string;
  listingName: string;
  onClose: () => void;
}

export function ImageManager({ listingType, listingId, listingName, onClose }: Props) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const qKey = ["listing-images", listingType, listingId];

  const { data: images = [], isLoading } = useQuery<ListingImage[]>({
    queryKey: qKey,
    queryFn: () => listingsApi.getListingImages(listingType, listingId).then((r) => r.data.data ?? r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (imageId: string) =>
      listingsApi.deleteListingImage(listingType, listingId, imageId),
    onSuccess: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  const primaryMutation = useMutation({
    mutationFn: (imageId: string) =>
      listingsApi.setPrimaryImage(listingType, listingId, imageId),
    onSuccess: () => qc.invalidateQueries({ queryKey: qKey }),
  });

  const uploadFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (files.length > 10) { setError("Maximum 10 images at once."); return; }
    setError(null);
    setUploading(true);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("images", f));
    try {
      await listingsApi.uploadImages(listingType, listingId, fd);
      qc.invalidateQueries({ queryKey: qKey });
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }, [listingType, listingId, qc, qKey]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    uploadFiles(e.dataTransfer.files);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900 text-lg">Manage Photos</h2>
            <p className="text-sm text-gray-400">{listingName}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Upload zone */}
          <div
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
              dragging ? "border-[#0A7E8C] bg-[#0A7E8C]/5" : "border-gray-200 hover:border-[#0A7E8C]/50 hover:bg-gray-50"
            }`}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2 text-[#0A7E8C]">
                <Loader2 size={32} className="animate-spin" />
                <p className="text-sm font-medium">Uploading…</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <ImagePlus size={32} />
                <p className="font-medium text-gray-600">Drop images here or click to browse</p>
                <p className="text-xs">JPG, PNG, WEBP · Max 10 files at once</p>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => uploadFiles(e.target.files)}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>
          )}

          {/* Image grid */}
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 size={28} className="animate-spin text-gray-300" /></div>
          ) : images.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">No photos yet — upload your first one above.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {images.map((img) => (
                <div key={img.id} className="group relative rounded-xl overflow-hidden bg-gray-100 aspect-[4/3]">
                  {img.image_url ? (
                    <Image
                      src={img.image_url}
                      alt={img.caption || "listing photo"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, 33vw"
                      unoptimized
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-300">
                      <Upload size={24} />
                    </div>
                  )}

                  {/* Primary badge */}
                  {img.is_primary && (
                    <span className="absolute top-2 left-2 bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Star size={10} fill="white" /> Featured
                    </span>
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    {!img.is_primary && (
                      <button
                        title="Set as featured"
                        onClick={() => primaryMutation.mutate(img.id)}
                        className="bg-amber-400 hover:bg-amber-500 text-white p-2 rounded-full transition-colors"
                      >
                        <Star size={14} />
                      </button>
                    )}
                    <button
                      title="Delete"
                      onClick={() => deleteMutation.mutate(img.id)}
                      className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-400">
          <span>{images.length} photo{images.length !== 1 ? "s" : ""} · First photo = featured thumbnail</span>
          <button onClick={onClose} className="text-[#0A7E8C] font-semibold hover:underline">Done</button>
        </div>
      </div>
    </div>
  );
}
