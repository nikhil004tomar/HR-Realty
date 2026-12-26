import API_URL from "@/lib/api";
import { getToken } from "@/lib/auth";

/* ============================================================
   TYPES
============================================================ */

export type BackendCategory =
  | "projects"
  | "events"
  | "site"
  | "videos"
  | "press";

export type DisplayCategory =
  | "All"
  | "Projects"
  | "Events"
  | "Site Visits"
  | "Videos"
  | "Press";

export interface GalleryItem {
  id: number;
  title: string;
  description: string | null;
  category: BackendCategory;
  media_type: "image" | "video";
  file_url: string;
  thumbnail_url: string | null;
  video_url: string | null;
  alt_text: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryItemUpdate {
  title?: string;
  description?: string | null;
  category?: BackendCategory;
  alt_text?: string | null;
  thumbnail_url?: string | null;
  video_url?: string | null;
  display_order?: number;
  is_published?: boolean;
}

/* ============================================================
   CATEGORY HELPERS
============================================================ */

export const CATEGORY_MAP: Record<DisplayCategory, BackendCategory | "all"> = {
  All: "all",
  Projects: "projects",
  Events: "events",
  "Site Visits": "site",
  Videos: "videos",
  Press: "press",
};

export const BACKEND_TO_DISPLAY_CATEGORY: Record<BackendCategory, DisplayCategory> = {
  projects: "Projects",
  events: "Events",
  site: "Site Visits",
  videos: "Videos",
  press: "Press",
};

export const DISPLAY_CATEGORIES: DisplayCategory[] = [
  "All",
  "Projects",
  "Events",
  "Site Visits",
  "Videos",
  "Press",
];

export const ADMIN_CATEGORIES: { value: BackendCategory; label: DisplayCategory }[] = [
  { value: "projects", label: "Projects" },
  { value: "events", label: "Events" },
  { value: "site", label: "Site Visits" },
  { value: "videos", label: "Videos" },
  { value: "press", label: "Press" },
];

/* ============================================================
   IMAGE / MEDIA URL HELPER
============================================================ */

export function getGalleryMediaUrl(url?: string | null): string {
  if (!url) {
    return "/images/placeholder.jpg";
  }

  const cleanUrl = url.trim();

  if (!cleanUrl) {
    return "/images/placeholder.jpg";
  }

  // Already a full external URL
  if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
    // If it points to internal docker or localhost, rewrite to public API_URL
    if (cleanUrl.startsWith("http://backend:8000")) {
      return cleanUrl.replace("http://backend:8000", API_URL);
    }
    if (cleanUrl.startsWith("http://127.0.0.1:8000")) {
      return cleanUrl.replace("http://127.0.0.1:8000", API_URL);
    }
    return cleanUrl;
  }

  // Local frontend public asset
  if (
    cleanUrl.startsWith("/images/") ||
    cleanUrl.startsWith("/videos/") ||
    cleanUrl.startsWith("/samples/")
  ) {
    return cleanUrl;
  }

  // Relative path like /uploads/gallery/projects/abc.jpg
  return `${API_URL}${cleanUrl.startsWith("/") ? cleanUrl : `/${cleanUrl}`}`;
}

export type GalleryVideoKind = "youtube" | "instagram" | "direct_video";

export interface ParsedGalleryVideo {
  kind: GalleryVideoKind;
  rawUrl: string;
  embedUrl: string | null;
  autoplayEmbedUrl: string | null;
  thumbnailFallback: string | null;
  label: string;
}

/**
 * Detect whether a video URL points to YouTube (watch, shorts, live, youtu.be),
 * Instagram (reel, p, tv), or a direct hosted video stream.
 */
export function parseGalleryVideoSource(url?: string | null): ParsedGalleryVideo {
  const raw = (url || "").trim();
  if (!raw) {
    return {
      kind: "direct_video",
      rawUrl: "",
      embedUrl: null,
      autoplayEmbedUrl: null,
      thumbnailFallback: null,
      label: "Video",
    };
  }

  try {
    const parsed = new URL(
      raw.startsWith("http://") || raw.startsWith("https://")
        ? raw
        : `https://www.thehrrealty.com${raw.startsWith("/") ? raw : `/${raw}`}`
    );
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname;

    // YouTube parsing
    let youtubeId: string | null = null;
    const isShort = path.startsWith("/shorts/");

    if (host.includes("youtu.be")) {
      const candidate = path.replace(/^\/+/, "").split("/")[0];
      if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) {
        youtubeId = candidate;
      }
    } else if (
      host.includes("youtube.com") ||
      host.includes("youtube-nocookie.com")
    ) {
      if (path.startsWith("/watch")) {
        const v = parsed.searchParams.get("v");
        if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) {
          youtubeId = v;
        }
      } else {
        for (const prefix of ["/shorts/", "/embed/", "/live/", "/v/"]) {
          if (path.startsWith(prefix)) {
            const candidate = path.slice(prefix.length).split("/")[0];
            if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) {
              youtubeId = candidate;
              break;
            }
          }
        }
      }
    }

    if (youtubeId) {
      return {
        kind: "youtube",
        rawUrl: raw,
        embedUrl: `https://www.youtube.com/embed/${youtubeId}?rel=0`,
        autoplayEmbedUrl: `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`,
        thumbnailFallback: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
        label: isShort ? "YouTube Short" : "YouTube",
      };
    }

    // Instagram Reel / Post / TV parsing (supports /reel/CODE and /user/reel/CODE)
    if (host.includes("instagram.com")) {
      const igMatch = path.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
      if (igMatch) {
        const rawType = igMatch[1].toLowerCase();
        const igType = rawType === "reels" ? "reel" : rawType;
        const shortcode = igMatch[2];
        return {
          kind: "instagram",
          rawUrl: raw,
          embedUrl: `https://www.instagram.com/${igType}/${shortcode}/embed/captioned/`,
          autoplayEmbedUrl: `https://www.instagram.com/${igType}/${shortcode}/embed/`,
          thumbnailFallback: null,
          label: igType === "reel" ? "Instagram Reel" : "Instagram Post",
        };
      }
    }
  } catch {
    // Fall back safely to direct_video
  }

  return {
    kind: "direct_video",
    rawUrl: raw,
    embedUrl: null,
    autoplayEmbedUrl: null,
    thumbnailFallback: null,
    label: "Video",
  };
}

/**
 * Resolve the card thumbnail image for a gallery item, returning null for
 * Instagram posts without a custom cover image so callers can render a crisp branded card.
 */
export function getGalleryCardThumbnail(item: GalleryItem): string | null {
  if (item.thumbnail_url) {
    return getGalleryMediaUrl(item.thumbnail_url);
  }
  if (item.media_type === "image") {
    return getGalleryMediaUrl(item.file_url);
  }
  const parsed = parseGalleryVideoSource(item.video_url || item.file_url);
  if (parsed.thumbnailFallback) {
    return parsed.thumbnailFallback;
  }
  if (parsed.kind === "instagram") {
    return null;
  }
  return "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1000";
}

/* ============================================================
   FALLBACK GALLERY DATA (When backend empty or offline)
============================================================ */

export const FALLBACK_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 101,
    title: "Dholera Smart City Activation Area",
    description: "Aerial view of ongoing smart infrastructure development in Dholera SIR.",
    category: "projects",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "Dholera Smart City Development",
    display_order: 1,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 102,
    title: "Modern Expressway & Linear Infrastructure",
    description: "Four-lane and six-lane connectivity corridors linking Ahmedabad to Dholera.",
    category: "projects",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "Modern Infrastructure",
    display_order: 2,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 103,
    title: "Investor Meet & Corporate Summit",
    description: "HR Realty International leadership addressing prime real estate investors.",
    category: "events",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "HR Realty Investor Summit",
    display_order: 3,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 104,
    title: "Project Ground Site Inspection",
    description: "Direct on-ground client walkthrough and site verification at TP2 Dholera.",
    category: "site",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "Project Site Visit",
    display_order: 4,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 105,
    title: "Dholera SIR Mega Vision & Evolution",
    description: "Cinematic overview of India's first platinum-rated greenfield smart city.",
    category: "videos",
    media_type: "video",
    file_url: "/videos/dholera-hero.mp4",
    thumbnail_url: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1200",
    video_url: "/videos/dholera-hero.mp4",
    alt_text: "Dholera Video Tour",
    display_order: 5,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 106,
    title: "Urban Industrial & Residential Zones",
    description: "Zoned plotted developments ready for immediate investment and future growth.",
    category: "projects",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "Urban Development Dholera",
    display_order: 6,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 107,
    title: "National Business Conclave",
    description: "Engaging discussions on Gujarat's high-yield infrastructure and economic hubs.",
    category: "events",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "Business Conference",
    display_order: 7,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 108,
    title: "Substation & Trunk Utility Infrastructure",
    description: "Underground utilities, 24/7 power and smart water management systems.",
    category: "site",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "Trunk Utility Infrastructure",
    display_order: 8,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 109,
    title: "Press & Media Coverage on Dholera SIR",
    description: "National media highlights HR Realty's leadership in plotted development.",
    category: "press",
    media_type: "image",
    file_url: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
    thumbnail_url: null,
    video_url: null,
    alt_text: "Media and Press Coverage",
    display_order: 9,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

/* ============================================================
   API FUNCTIONS
============================================================ */

/**
 * Fetch public published gallery items.
 */
export async function getPublicGallery(
  category?: BackendCategory
): Promise<GalleryItem[]> {
  try {
    const url = new URL(`${API_URL}/api/gallery`);
    if (category) {
      url.searchParams.set("category", category);
    }

    const res = await fetch(url.toString(), {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.warn("Public gallery API returned non-OK status:", res.status);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to fetch public gallery:", err);
    return [];
  }
}

/**
 * Fetch all gallery items for admin management.
 */
export async function getAdminGallery(): Promise<GalleryItem[]> {
  const token = getToken();
  if (!token) {
    throw new Error("Unauthorized: Admin token missing");
  }

  const res = await fetch(`${API_URL}/api/gallery/admin/all`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to load gallery items: ${errText || res.statusText}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Upload a new gallery item (image or video).
 */
export async function uploadGalleryItem(formData: FormData): Promise<GalleryItem> {
  const token = getToken();
  if (!token) {
    throw new Error("Unauthorized: Admin token missing");
  }

  const res = await fetch(`${API_URL}/api/gallery/admin/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    const message =
      errorData?.detail ||
      errorData?.message ||
      "Failed to upload gallery media.";
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }

  return res.json();
}

/**
 * Update an existing gallery item.
 */
export async function updateGalleryItem(
  id: number,
  data: GalleryItemUpdate
): Promise<GalleryItem> {
  const token = getToken();
  if (!token) {
    throw new Error("Unauthorized: Admin token missing");
  }

  const res = await fetch(`${API_URL}/api/gallery/admin/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    const message =
      errorData?.detail ||
      errorData?.message ||
      "Failed to update gallery item.";
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }

  return res.json();
}

/**
 * Toggle publish status of a gallery item.
 */
export async function publishGalleryItem(
  id: number,
  is_published: boolean
): Promise<GalleryItem> {
  return updateGalleryItem(id, { is_published });
}

/**
 * Delete a gallery item.
 */
export async function deleteGalleryItem(id: number): Promise<{ message: string }> {
  const token = getToken();
  if (!token) {
    throw new Error("Unauthorized: Admin token missing");
  }

  const res = await fetch(`${API_URL}/api/gallery/admin/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    const message =
      errorData?.detail ||
      errorData?.message ||
      "Failed to delete gallery item.";
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }

  return res.json();
}

export interface GalleryLinkCreatePayload {
  title: string;
  media_url: string;
  category: BackendCategory;
  media_type: "image" | "video";
  thumbnail_url?: string | null;
  description?: string | null;
  alt_text?: string | null;
  display_order?: number;
  is_published?: boolean;
}

/**
 * Create a gallery item from a YouTube, Instagram, or external media link.
 */
export async function uploadGalleryLink(
  payload: GalleryLinkCreatePayload
): Promise<GalleryItem> {
  const token = getToken();
  if (!token) {
    throw new Error("Unauthorized: Admin token missing");
  }

  const res = await fetch(`${API_URL}/api/gallery/admin/upload-link`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    const message =
      errorData?.detail ||
      errorData?.message ||
      "Failed to save media link.";
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }

  return res.json();
}
