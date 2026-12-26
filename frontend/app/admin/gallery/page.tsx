"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Images,
  Link2,
  Loader2,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import AdminGuard from "@/components/admin/AdminGuard";
import GalleryModal from "@/components/gallery/GalleryModal";
import {
  ADMIN_CATEGORIES,
  BACKEND_TO_DISPLAY_CATEGORY,
  BackendCategory,
  GalleryItem,
  deleteGalleryItem,
  getAdminGallery,
  getGalleryCardThumbnail,
  getGalleryMediaUrl,
  parseGalleryVideoSource,
  publishGalleryItem,
  updateGalleryItem,
  uploadGalleryItem,
  uploadGalleryLink,
} from "@/lib/gallery";

type UploadSourceMode = "file" | "link";

export default function AdminGalleryPage() {
  const router = useRouter();

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [playingItem, setPlayingItem] = useState<GalleryItem | null>(null);

  // Modal form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sourceMode, setSourceMode] = useState<UploadSourceMode>("file");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [altText, setAltText] = useState("");
  const [category, setCategory] = useState<BackendCategory>("projects");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [published, setPublished] = useState(true);

  // File & link upload states
  const [file, setFile] = useState<File | null>(null);
  const [mediaUrlInput, setMediaUrlInput] = useState("");
  const [thumbnailUrlInput, setThumbnailUrlInput] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [thumbPreview, setThumbPreview] = useState("");
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const thumbFileRef = useRef<HTMLInputElement>(null);

  const parsedLinkPreview = useMemo(
    () => parseGalleryVideoSource(mediaUrlInput),
    [mediaUrlInput]
  );

  // Fetch admin items (called manually on Refresh)
  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminGallery();
      setItems(data);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to load gallery items";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialItems() {
      try {
        const data = await getAdminGallery();
        if (active) {
          setItems(data);
        }
      } catch (err: unknown) {
        if (active) {
          const msg =
            err instanceof Error ? err.message : "Failed to load gallery items";
          setFeedback({ type: "error", message: msg });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialItems();

    return () => {
      active = false;
    };
  }, []);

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

  const publishedCount = items.filter((item) => item.is_published).length;
  const draftCount = items.length - publishedCount;
  const videoCount = items.filter((item) => item.media_type === "video").length;

  function openAddForm(defaultMode: UploadSourceMode = "file") {
    setEditingId(null);
    setSourceMode(defaultMode);
    setTitle("");
    setDescription("");
    setAltText("");
    setCategory(defaultMode === "link" ? "videos" : "projects");
    setDisplayOrder(0);
    setFile(null);
    setMediaUrlInput("");
    setThumbnailUrlInput("");
    setThumbnailFile(null);
    setPreview("");
    setThumbPreview("");
    setPublished(true);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(item: GalleryItem) {
    setEditingId(item.id);
    const isExternalLink =
      item.file_url.startsWith("http://") || item.file_url.startsWith("https://");
    setSourceMode(isExternalLink ? "link" : "file");
    setTitle(item.title);
    setDescription(item.description || "");
    setAltText(item.alt_text || "");
    setCategory(item.category);
    setDisplayOrder(item.display_order || 0);
    setMediaUrlInput(item.video_url || item.file_url || "");
    setThumbnailUrlInput(item.thumbnail_url || "");
    setThumbnailFile(null);
    setPreview(getGalleryMediaUrl(item.file_url));
    setThumbPreview(item.thumbnail_url ? getGalleryMediaUrl(item.thumbnail_url) : "");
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
      setFormError(
        "Please select a supported image (JPG, PNG, WEBP) or video (MP4, WEBM)."
      );
      return;
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      setFormError("File size exceeds 100 MB limit.");
      return;
    }

    if (isVideo && category !== "videos") {
      setCategory("videos");
    } else if (isImage && category === "videos") {
      setCategory("projects");
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setFormError("");
  }

  function handleThumbFile(selectedFile: File | undefined) {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      setFormError("Cover thumbnail must be a JPG, PNG, or WEBP image.");
      return;
    }
    setThumbnailFile(selectedFile);
    setThumbPreview(URL.createObjectURL(selectedFile));
    setFormError("");
  }

  async function handleSaveItem() {
    if (!title.trim()) {
      setFormError("Please enter a media title.");
      return;
    }

    if (!editingId) {
      if (sourceMode === "file" && !file) {
        setFormError("Please select a media file to upload.");
        return;
      }
      if (sourceMode === "link") {
        const cleanUrl = mediaUrlInput.trim();
        if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
          setFormError(
            "Please paste a valid YouTube, Instagram, or video link (https://...)."
          );
          return;
        }
      }
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (editingId) {
        const updated = await updateGalleryItem(editingId, {
          title: title.trim(),
          description: description.trim() || null,
          category,
          alt_text: altText.trim() || null,
          thumbnail_url: thumbnailUrlInput.trim() || undefined,
          video_url:
            sourceMode === "link" && mediaUrlInput.trim()
              ? mediaUrlInput.trim()
              : undefined,
          display_order: Number(displayOrder) || 0,
          is_published: published,
        });

        setItems((current) =>
          current.map((item) => (item.id === editingId ? updated : item))
        );
        setFeedback({
          type: "success",
          message: "Gallery item updated successfully.",
        });
      } else if (sourceMode === "link") {
        const cleanUrl = mediaUrlInput.trim();
        const autoThumb =
          thumbnailUrlInput.trim() || parsedLinkPreview.thumbnailFallback || "";

        let created: GalleryItem;
        if (thumbnailFile) {
          const formData = new FormData();
          formData.append("title", title.trim());
          formData.append("category", category);
          formData.append("media_type", "video");
          formData.append("media_url", cleanUrl);
          formData.append("thumbnail_file", thumbnailFile);
          if (description.trim()) {
            formData.append("description", description.trim());
          }
          if (altText.trim()) formData.append("alt_text", altText.trim());
          formData.append("display_order", String(displayOrder || 0));
          formData.append("is_published", published ? "true" : "false");
          created = await uploadGalleryItem(formData);
        } else {
          created = await uploadGalleryLink({
            title: title.trim(),
            media_url: cleanUrl,
            category,
            media_type: "video",
            thumbnail_url: autoThumb || null,
            description: description.trim() || null,
            alt_text: altText.trim() || null,
            display_order: Number(displayOrder) || 0,
            is_published: published,
          });
        }

        setItems((current) => [created, ...current]);
        setFeedback({
          type: "success",
          message: `${parsedLinkPreview.label} post added to gallery.`,
        });
      } else {
        if (!file) throw new Error("File is required for new item");

        const mediaType = file.type.startsWith("video/") ? "video" : "image";
        const formData = new FormData();
        formData.append("title", title.trim());
        formData.append("category", category);
        formData.append("media_type", mediaType);
        formData.append("file", file);
        if (description.trim()) {
          formData.append("description", description.trim());
        }
        if (altText.trim()) formData.append("alt_text", altText.trim());
        formData.append("display_order", String(displayOrder || 0));
        formData.append("is_published", published ? "true" : "false");

        const created = await uploadGalleryItem(formData);
        setItems((current) => [created, ...current]);
        setFeedback({
          type: "success",
          message: "Media uploaded successfully to gallery.",
        });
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
        message: `Media "${item.title}" is now ${updated.is_published ? "published" : "draft"
          }.`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to toggle status.";
      setFeedback({ type: "error", message: msg });
    }
  }

  async function handleDelete(id: number, itemTitle: string) {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete "${itemTitle}"?`
      )
    ) {
      return;
    }

    try {
      await deleteGalleryItem(id);
      setItems((current) => current.filter((item) => item.id !== id));
      setFeedback({
        type: "success",
        message: `Deleted "${itemTitle}" successfully.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete item.";
      setFeedback({ type: "error", message: msg });
    }
  }

  const playingIndex = playingItem
    ? visibleItems.findIndex((i) => i.id === playingItem.id)
    : -1;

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
                <h1 className="text-lg font-bold text-gray-900">
                  Gallery Management
                </h1>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
                  HR Realty Admin
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={loadItems}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              title="Refresh gallery list"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={() => openAddForm("link")}
              className="flex items-center gap-2 rounded-lg border border-[#C9A45C] bg-[#C9A45C] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#043927] transition hover:bg-[#b2965d]"
            >
              <Link2 size={15} />
              Add YouTube / Instagram Link
            </button>
            <button
              onClick={() => openAddForm("file")}
              className="flex items-center gap-2 rounded-lg bg-[#043927] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#0b5139]"
            >
              <Plus size={16} />
              Upload File
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-8 md:px-10">
          {/* TOAST / FEEDBACK */}
          {feedback && (
            <div
              className={`mb-6 flex items-center justify-between rounded-xl p-4 ${feedback.type === "success"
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
              { label: "Total Media", value: items.length, icon: Images },
              { label: "Published", value: publishedCount, icon: Eye },
              { label: "Drafts", value: draftCount, icon: EyeOff },
              { label: "Videos & Reels", value: videoCount, icon: Film },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      {stat.label}
                    </p>
                    <Icon size={18} className="text-[#C9A45C]" />
                  </div>
                  <p className="text-2xl font-bold text-[#043927]">
                    {stat.value}
                  </p>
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
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-xs outline-none transition focus:border-[#C9A45C]"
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
                className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs font-medium text-gray-700 outline-none focus:border-[#C9A45C]"
              >
                <option value="All">All Categories &amp; Status</option>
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
            <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white py-20">
              <Loader2 className="h-7 w-7 animate-spin text-[#043927]" />
              <span className="ml-3 text-xs text-gray-500">
                Loading gallery items...
              </span>
            </div>
          )}

          {/* MEDIA GRID */}
          {!loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => {
                const mediaUrl = getGalleryMediaUrl(item.file_url);
                const parsedVideo = parseGalleryVideoSource(
                  item.video_url || item.file_url
                );
                const cardThumb = getGalleryCardThumbnail(item);
                const displayCategory =
                  BACKEND_TO_DISPLAY_CATEGORY[item.category] || item.category;

                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition hover:shadow-md"
                  >
                    <div
                      onClick={() => setPlayingItem(item)}
                      className="group relative aspect-[16/10] cursor-pointer overflow-hidden bg-gray-900"
                    >
                      {item.media_type === "video" ? (
                        cardThumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cardThumb}
                            alt={item.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : parsedVideo.kind === "instagram" ? (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] p-6 text-center text-white">
                            <Film size={32} className="mb-2 opacity-90" />
                            <p className="text-xs font-bold uppercase tracking-widest">
                              {parsedVideo.label}
                            </p>
                            <p className="mt-1 line-clamp-1 max-w-[220px] text-[11px] text-white/85">
                              {item.title}
                            </p>
                          </div>
                        ) : (
                          <video
                            src={mediaUrl}
                            className="h-full w-full object-cover"
                            muted
                            preload="metadata"
                          />
                        )
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      )}

                      {/* Click-to-Play Overlay for Videos / Click-to-Preview for Images */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-90 transition group-hover:bg-black/40">
                        {item.media_type === "video" && (
                          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-[#043927]/85 text-white shadow-lg transition group-hover:scale-110 group-hover:bg-[#C9A45C] group-hover:text-[#043927]">
                            <Play size={20} fill="currentColor" />
                          </span>
                        )}
                      </div>

                      {/* Status & Source Badges */}
                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${item.is_published
                              ? "bg-[#e4f2e9] text-[#17613b]"
                              : "bg-[#fff2dc] text-[#94671e]"
                            }`}
                        >
                          {item.is_published ? "Published" : "Draft"}
                        </span>
                        {item.media_type === "video" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            <Film size={10} /> {parsedVideo.label}
                          </span>
                        )}
                      </div>

                      {item.display_order > 0 && (
                        <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-medium text-white">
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
                          onClick={() => setPlayingItem(item)}
                          className="flex items-center gap-1.5 rounded-lg bg-[#043927]/5 px-3 py-1.5 text-xs font-semibold text-[#043927] hover:bg-[#043927] hover:text-white"
                        >
                          <Play size={12} />{" "}
                          {item.media_type === "video" ? "Play" : "Preview"}
                        </button>

                        <button
                          onClick={() => openEditForm(item)}
                          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-[#C9A45C] hover:text-[#043927]"
                        >
                          <Pencil size={12} /> Edit
                        </button>

                        <button
                          onClick={() => handleTogglePublish(item)}
                          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${item.is_published
                              ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                              : "border-green-200 text-green-700 hover:bg-green-50"
                            }`}
                        >
                          {item.is_published ? (
                            <>
                              <EyeOff size={12} /> Unpublish
                            </>
                          ) : (
                            <>
                              <Eye size={12} /> Publish
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="ml-auto flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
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
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-gray-500">
              <Images size={36} className="mx-auto mb-2 text-gray-300" />
              <p className="text-sm font-medium">
                No media found in this filter.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  onClick={() => openAddForm("link")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#043927]"
                >
                  <Link2 size={14} /> Add YouTube / Instagram Link
                </button>
                <button
                  onClick={() => openAddForm("file")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#043927] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus size={14} /> Upload Media File
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ADD / EDIT MODAL */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
            <div className="my-8 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <h3 className="text-lg font-bold text-[#043927]">
                  {editingId ? "Edit Media Details" : "Add Media to Gallery"}
                </h3>
                <button
                  onClick={() => setShowForm(false)}
                  aria-label="Close modal"
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="max-h-[80vh] space-y-4 overflow-y-auto p-6">
                {formError && (
                  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertCircle size={15} />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Upload Mode Switch (only on new upload) */}
                {!editingId && (
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 bg-[#f4f5f1] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSourceMode("file");
                        setFormError("");
                      }}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition ${sourceMode === "file"
                          ? "bg-[#043927] text-white shadow-xs"
                          : "text-gray-600 hover:text-[#043927]"
                        }`}
                    >
                      <Upload size={14} />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSourceMode("link");
                        setCategory("videos");
                        setFormError("");
                      }}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition ${sourceMode === "link"
                          ? "bg-[#043927] text-white shadow-xs"
                          : "text-gray-600 hover:text-[#043927]"
                        }`}
                    >
                      <Link2 size={14} />
                      YouTube / Instagram Link
                    </button>
                  </div>
                )}

                {/* Media Title */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Dholera SIR Site Tour Reel"
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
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
                      onChange={(e) =>
                        setCategory(e.target.value as BackendCategory)
                      }
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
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
                      onChange={(e) =>
                        setDisplayOrder(parseInt(e.target.value, 10) || 0)
                      }
                      placeholder="0"
                      className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
                    />
                  </div>
                </div>

                {/* Link Mode Inputs & Live Video Preview */}
                {sourceMode === "link" && (
                  <div className="space-y-4 rounded-xl border border-[#C9A45C]/40 bg-[#fafaf6] p-4">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#043927]">
                          YouTube / Instagram / Video URL{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        {mediaUrlInput.trim() && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#043927] px-2.5 py-0.5 text-[10px] font-bold text-[#C9A45C]">
                            <Video size={10} /> {parsedLinkPreview.label} Detected
                          </span>
                        )}
                      </div>
                      <input
                        type="url"
                        value={mediaUrlInput}
                        onChange={(e) => setMediaUrlInput(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... or https://www.instagram.com/reel/..."
                        className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
                      />
                      <p className="mt-1 text-[10px] text-gray-500">
                        Supports YouTube videos, YouTube Shorts, Instagram Reels,
                        Instagram Posts, or direct .mp4 links.
                      </p>
                    </div>

                    {/* Optional Custom Cover Thumbnail for Instagram Reels or Videos */}
                    {!editingId && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-gray-700">
                            Cover Thumbnail URL (Optional)
                          </label>
                          <input
                            type="url"
                            value={thumbnailUrlInput}
                            onChange={(e) =>
                              setThumbnailUrlInput(e.target.value)
                            }
                            placeholder={
                              parsedLinkPreview.thumbnailFallback ||
                              "Auto for YouTube, or paste image URL..."
                            }
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#C9A45C]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-gray-700">
                            Or Upload Cover Image
                          </label>
                          <input
                            ref={thumbFileRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleThumbFile(e.target.files?.[0])
                            }
                          />
                          <button
                            type="button"
                            onClick={() => thumbFileRef.current?.click()}
                            className="w-full truncate rounded-lg border border-dashed border-[#C9A45C] bg-white px-3 py-2 text-left text-xs font-medium text-[#043927] hover:bg-[#f4f5f1]"
                          >
                            {thumbnailFile
                              ? thumbnailFile.name
                              : "Choose cover image (optional)"}
                          </button>
                        </div>
                      </div>
                    )}

                    {editingId && (
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-gray-700">
                          Cover Thumbnail URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={thumbnailUrlInput}
                          onChange={(e) => setThumbnailUrlInput(e.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#C9A45C]"
                        />
                      </div>
                    )}

                    {/* Live Embed / Play Preview Inside Modal */}
                    {mediaUrlInput.trim() && (
                      <div className="overflow-hidden rounded-xl border border-gray-200 bg-black">
                        {parsedLinkPreview.embedUrl ? (
                          <iframe
                            src={parsedLinkPreview.embedUrl}
                            title="Live video link preview"
                            className={
                              parsedLinkPreview.kind === "instagram"
                                ? "mx-auto h-[380px] w-full max-w-[360px] bg-white"
                                : "aspect-video w-full"
                            }
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            src={mediaUrlInput.trim()}
                            controls
                            className="aspect-video w-full bg-black"
                          />
                        )}
                      </div>
                    )}

                    {thumbPreview && (
                      <div className="rounded-lg border border-gray-200 bg-white p-2">
                        <p className="mb-1 text-[10px] font-semibold uppercase text-gray-500">
                          Custom Cover Preview
                        </p>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={thumbPreview}
                          alt="Cover preview"
                          className="max-h-32 w-full object-contain"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* File Upload Mode (new file upload) */}
                {!editingId && sourceMode === "file" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                      Select Image or Video File{" "}
                      <span className="text-red-500">*</span>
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
                      className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#C9A45C] bg-[#fafaf6] px-4 py-7 text-xs text-[#043927] transition hover:bg-[#f3f5ef]"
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

                {/* File Preview Box (for uploaded file / editing local item) */}
                {sourceMode === "file" && preview && (
                  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-2">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Media Preview
                    </p>
                    {file?.type.startsWith("video/") ||
                      category === "videos" ? (
                      <video
                        src={preview}
                        controls
                        className="max-h-48 w-full bg-black object-contain"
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
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2 text-xs outline-none focus:border-[#C9A45C]"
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
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C9A45C]"
                  />
                </div>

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
                    className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSaveItem}
                    className="flex items-center gap-2 rounded-lg bg-[#043927] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#0b5139] disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={14} />
                        {editingId
                          ? "Save Changes"
                          : sourceMode === "link"
                            ? "Add Video Link"
                            : "Upload to Gallery"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CLICK-TO-PLAY VIDEO / IMAGE PREVIEW LIGHTBOX IN ADMIN */}
        {playingItem && (
          <GalleryModal
            item={playingItem}
            items={visibleItems}
            currentIndex={playingIndex}
            totalCount={visibleItems.length}
            onClose={() => setPlayingItem(null)}
            onNavigate={(dir) => {
              if (playingIndex < 0 || visibleItems.length === 0) return;
              const nextIdx =
                (playingIndex + dir + visibleItems.length) %
                visibleItems.length;
              setPlayingItem(visibleItems[nextIdx]);
            }}
            onSelect={(selected) => setPlayingItem(selected)}
          />
        )}
      </main>
    </AdminGuard>
  );
}
