"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Search,
  Trash2,
  Eye,
  EyeOff,
  Pencil,
  X,
  Images,
  Video,
  Plus,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  AlertCircle,
  RefreshCw,
  Film,
} from "lucide-react";
import AdminGuard from "@/components/admin/AdminGuard";
import {
  getAdminGallery,
  uploadGalleryItem,
  updateGalleryItem,
  publishGalleryItem,
  deleteGalleryItem,
  getGalleryMediaUrl,
  ADMIN_CATEGORIES,
  BACKEND_TO_DISPLAY_CATEGORY,
  BackendCategory,
  GalleryItem,
} from "@/lib/gallery";

export default function AdminGalleryPage() {
  const router = useRouter();

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Modal form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [altText, setAltText] = useState("");
  const [category, setCategory] = useState<BackendCategory>("projects");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [published, setPublished] = useState(true);

  // File upload states
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  // Fetch admin items
  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminGallery();
      setItems(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load gallery items";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // Filtered gallery items
  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q));

      const matchesFilter =
        filter === "All" ||
        (filter === "Published" && item.is_published) ||
        (filter === "Draft" && !item.is_published) ||
        (filter === "Videos" && item.media_type === "video") ||
        (filter === "Images" && item.media_type === "image") ||
        item.category === filter;

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  // Statistics
  const publishedCount = items.filter((item) => item.is_published).length;
  const draftCount = items.length - publishedCount;
  const videoCount = items.filter((item) => item.media_type === "video").length;

  function openAddForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setAltText("");
    setCategory("projects");
    setDisplayOrder(0);
    setFile(null);
    setPreview("");
    setPublished(true);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(item: GalleryItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || "");
    setAltText(item.alt_text || "");
    setCategory(item.category);
    setDisplayOrder(item.display_order || 0);
    setPreview(getGalleryMediaUrl(item.file_url));
    setFile(null);
    setPublished(item.is_published);
    setFormError("");
    setShowForm(true);
  }

  function handleFile(selectedFile: File | undefined) {
    if (!selectedFile) return;

    const isImage = selectedFile.type.startsWith("image/");
    const isVideo = selectedFile.type.startsWith("video/");

    if (!isImage && !isVideo) {
      setFormError("Please select a supported image (JPG, PNG, WEBP) or video (MP4, WEBM).");
      return;
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      setFormError("File size exceeds 100 MB limit.");
      return;
    }

    // Auto switch category to videos if a video is uploaded
    if (isVideo && category !== "videos") {
      setCategory("videos");
    } else if (isImage && category === "videos") {
      setCategory("projects");
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setFormError("");
  }

  async function handleSaveItem() {
    if (!title.trim()) {
      setFormError("Please enter a media title.");
      return;
    }

    if (!editingId && !file) {
      setFormError("Please select a media file to upload.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (editingId) {
        // Edit existing item
        const updated = await updateGalleryItem(editingId, {
          title: title.trim(),
          description: description.trim() || null,
          category,
          alt_text: altText.trim() || null,
          display_order: Number(displayOrder) || 0,
          is_published: published,
        });

        setItems((current) =>
          current.map((item) => (item.id === editingId ? updated : item))
        );
        setFeedback({ type: "success", message: "Gallery item updated successfully." });
      } else {
        // Create new item
        if (!file) throw new Error("File is required for new item");

        const mediaType = file.type.startsWith("video/") ? "video" : "image";
        const formData = new FormData();
        formData.append("title", title.trim());
        formData.append("category", category);
        formData.append("media_type", mediaType);
        formData.append("file", file);
        if (description.trim()) formData.append("description", description.trim());
        if (altText.trim()) formData.append("alt_text", altText.trim());
        formData.append("display_order", String(displayOrder || 0));
        formData.append("is_published", published ? "true" : "false");

        const created = await uploadGalleryItem(formData);
        setItems((current) => [created, ...current]);
        setFeedback({ type: "success", message: "Media uploaded successfully to gallery." });
      }

      setShowForm(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save item.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTogglePublish(item: GalleryItem) {
    try {
      const updated = await publishGalleryItem(item.id, !item.is_published);
      setItems((current) =>
        current.map((i) => (i.id === item.id ? updated : i))
      );
      setFeedback({
        type: "success",
        message: `Media "${item.title}" is now ${
          updated.is_published ? "published" : "draft"
        }.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to toggle status.";
      setFeedback({ type: "error", message: msg });
    }
  }

  async function handleDelete(id: number, itemTitle: string) {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete "${itemTitle}"? This will delete the media file from the server.`
      )
    ) {
      return;
    }

    try {
      await deleteGalleryItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
      setFeedback({ type: "success", message: `Deleted "${itemTitle}" successfully.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete item.";
      setFeedback({ type: "error", message: msg });
    }
  }

  return (
    <AdminGuard>
      <main className="min-h-screen bg-[#f4f5f1] text-[#18372c]">
        {/* TOP HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 py-5 md:px-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin")}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100"
              aria-label="Back to dashboard"
            >
              <ArrowLeft size={19} />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#043927] text-[#C9A45C]">
                <Images size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Gallery Management</h1>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
                  HR Realty Admin
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadItems}
              disabled={loading}
              className="flex items-center gap-2 border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              title="Refresh gallery list"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={openAddForm}
              className="flex items-center gap-2 bg-[#043927] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#0b5139]"
            >
              <Plus size={16} />
              Add Media
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-8 md:px-10">
          {/* TOAST / FEEDBACK */}
          {feedback && (
            <div
              className={`mb-6 flex items-center justify-between p-4 ${
                feedback.type === "success"
                  ? "border border-green-200 bg-green-50 text-green-800"
                  : "border border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <div className="flex items-center gap-3 text-sm">
                {feedback.type === "success" ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertCircle size={18} />
                )}
                <span>{feedback.message}</span>
              </div>
              <button
                onClick={() => setFeedback(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* DASHBOARD STATS */}
          <div className="mb-8 grid gap-4 sm:grid-cols-4">
            {[
              {
                label: "Total Media",
                value: items.length,
                icon: Images,
              },
              {
                label: "Published",
                value: publishedCount,
                icon: Eye,
              },
              {
                label: "Drafts",
                value: draftCount,
                icon: EyeOff,
              },
              {
                label: "Videos",
                value: videoCount,
                icon: Film,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      {stat.label}
                    </p>
                    <Icon size={18} className="text-[#C9A45C]" />
                  </div>
                  <p className="text-2xl font-bold text-[#043927]">{stat.value}</p>
                </div>
              );
            })}
          </div>

          {/* SEARCH & FILTERS */}
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="relative w-full max-w-md">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search gallery by title..."
                className="w-full border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-xs outline-none transition focus:border-[#C9A45C]"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border border-gray-200 bg-white px-3 py-2.5 text-xs font-medium text-gray-700 outline-none focus:border-[#C9A45C]"
              >
                <option value="All">All Categories & Status</option>
                <option value="Published">Published Only</option>
                <option value="Draft">Drafts Only</option>
                <option value="Videos">Videos Only</option>
                <option value="Images">Images Only</option>
                {ADMIN_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    Category: {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* LOADING STATE */}
          {loading && (
            <div className="flex items-center justify-center bg-white py-20 border border-gray-200">
              <Loader2 className="h-7 w-7 animate-spin text-[#043927]" />
              <span className="ml-3 text-xs text-gray-500">Loading gallery items...</span>
            </div>
          )}

          {/* MEDIA GRID */}
          {!loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => {
                const mediaUrl = getGalleryMediaUrl(item.file_url);
                const displayCategory =
                  BACKEND_TO_DISPLAY_CATEGORY[item.category] || item.category;

                return (
                  <article
                    key={item.id}
                    className="overflow-hidden border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-gray-900">
                      {item.media_type === "video" ? (
                        <video
                          src={mediaUrl}
                          className="h-full w-full object-cover"
                          muted
                          preload="metadata"
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      )}

                      {/* Status Badges */}
                      <div className="absolute left-3 top-3 flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            item.is_published
                              ? "bg-[#e4f2e9] text-[#17613b]"
                              : "bg-[#fff2dc] text-[#94671e]"
                          }`}
                        >
                          {item.is_published ? "Published" : "Draft"}
                        </span>
                        {item.media_type === "video" && (
                          <span className="flex items-center gap-1 bg-black/70 px-2 py-1 text-[10px] font-medium text-white">
                            <Film size={10} /> Video
                          </span>
                        )}
                      </div>

                      {item.display_order > 0 && (
                        <span className="absolute right-3 top-3 bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
                          Order: {item.display_order}
                        </span>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#a17d37]">
                          {displayCategory}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          ID: #{item.id}
                        </span>
                      </div>

                      <h3 className="line-clamp-1 text-base font-semibold text-[#043927]">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                          {item.description}
                        </p>
                      )}

                      {/* Action buttons */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
                        <button
                          onClick={() => openEditForm(item)}
                          className="flex items-center gap-1.5 border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-[#C9A45C] hover:text-[#043927]"
                        >
                          <Pencil size={13} /> Edit
                        </button>

                        <button
                          onClick={() => handleTogglePublish(item)}
                          className={`flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition ${
                            item.is_published
                              ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                              : "border-green-200 text-green-700 hover:bg-green-50"
                          }`}
                        >
                          {item.is_published ? (
                            <>
                              <EyeOff size={13} /> Unpublish
                            </>
                          ) : (
                            <>
                              <Eye size={13} /> Publish
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="ml-auto flex items-center gap-1.5 border border-red-200 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
                          title="Delete media"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && visibleItems.length === 0 && (
            <div className="border border-dashed border-gray-300 bg-white py-16 text-center text-gray-500">
              <Images size={36} className="mx-auto mb-2 text-gray-300" />
              <p className="text-sm font-medium">No media found in this filter.</p>
              <button
                onClick={openAddForm}
                className="mt-4 inline-flex items-center gap-2 bg-[#043927] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus size={14} /> Add First Media
              </button>
            </div>
          )}
        </div>

        {/* ADD / EDIT MODAL */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
            <div className="my-8 w-full max-w-xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <h3 className="text-lg font-bold text-[#043927]">
                  {editingId ? "Edit Media Details" : "Upload New Media"}
                </h3>
                <button
                  onClick={() => setShowForm(false)}
                  aria-label="Close modal"
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4 p-6">
                {formError && (
                  <div className="flex items-center gap-2 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertCircle size={15} />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Media Title */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Media Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Dholera SIR Residential Plots Inspection"
                    className="w-full border border-gray-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
                  />
                </div>

                {/* Category & Order */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as BackendCategory)}
                      className="w-full border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
                    >
                      {ADMIN_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Display Priority Order
                    </label>
                    <input
                      type="number"
                      value={displayOrder}
                      onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 0)}
                      placeholder="0"
                      className="w-full border border-gray-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description or location details..."
                    className="w-full border border-gray-200 px-3.5 py-2 text-xs outline-none focus:border-[#C9A45C]"
                  />
                </div>

                {/* Alt Text */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Image / Video Alt Text (SEO)
                  </label>
                  <input
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                    placeholder="Descriptive alt text for search engines..."
                    className="w-full border border-gray-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
                  />
                </div>

                {/* Media File Upload (required for new, optional for edit) */}
                {!editingId && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Select Image or Video File <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => handleFile(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="flex w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-[#C9A45C] bg-[#fafaf6] px-4 py-7 text-xs text-[#043927] transition hover:bg-[#f3f5ef]"
                    >
                      <ImagePlus size={26} className="text-[#C9A45C]" />
                      <span className="font-semibold">
                        {file ? file.name : "Click to select file"}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        Supports JPG, PNG, WEBP, MP4, WEBM (Max 100 MB)
                      </span>
                    </button>
                  </div>
                )}

                {/* Preview Box */}
                {preview && (
                  <div className="relative overflow-hidden rounded border border-gray-200 bg-gray-50 p-2">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Media Preview
                    </p>
                    {file?.type.startsWith("video/") || category === "videos" ? (
                      <video
                        src={preview}
                        controls
                        className="max-h-48 w-full object-contain bg-black"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={preview}
                        alt="Preview"
                        className="max-h-48 w-full object-contain"
                      />
                    )}
                  </div>
                )}

                {/* Published Checkbox */}
                <label className="flex items-center gap-2.5 text-xs font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#043927]"
                  />
                  Publish immediately (visible on public gallery)
                </label>

                {/* Submit button */}
                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSaveItem}
                    className="flex items-center gap-2 bg-[#043927] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#0b5139] disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={14} />
                        {editingId ? "Save Changes" : "Upload to Gallery"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </AdminGuard>
  );
}
