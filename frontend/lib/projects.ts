/* ============================================================
   API URL CONFIGURATION
============================================================ */

const API_URL =
  typeof window === "undefined"
    ? process.env.INTERNAL_API_URL || "https://api.thehrrealty.com"
    : process.env.NEXT_PUBLIC_API_URL || "https://api.thehrrealty.com";

/*
 * Public API URL.
 *
 * This URL can safely be used in browser HTML.
 *
 * Local:
 *   http://localhost:8000
 *
 * Production:
 *   https://api.thehrrealty.com
 */

const PUBLIC_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.thehrrealty.com";


/* ============================================================
   PROJECT IMAGE
============================================================ */

export interface ProjectImage {
  id: number;

  project_id: number;

  image_url: string;

  alt_text?: string | null;

  sort_order?: number;
}


/* ============================================================
   PROJECT
============================================================ */

export interface Project {
  id: number;

  slug: string;

  title: string;

  status: string;

  location: string;

  price: string;

  plot_size: string;

  property_type: string;

  possession: string;

  description: string;

  highlights: string[];

  amenities: string[];

  map_url?: string | null;

  is_published: boolean;

  created_at?: string;

  updated_at?: string | null;

  images: ProjectImage[];

  layout_plan?: {
    id?: number;
    project_id?: number;
    plan_image_url: string;
    plan_width: number;
    plan_height: number;
    plots: {
      id: string;
      plotNumber: string;
      points: { x: number; y: number }[];
      areaSqYd: number;
      status: "Available" | "On Hold" | "Sold";
      roadFrontage: string;
    }[];
  } | null;

  brochure?: {
    id?: number;
    project_id?: number;
    title: string;
    description?: string | null;
    file_url: string;
    original_name?: string | null;
    file_size_bytes?: number | null;
    created_at?: string;
    updated_at?: string | null;
  } | null;

  documents?: {
    id: number;
    project_id: number;
    title: string;
    doc_type: string;
    file_url: string;
    original_name?: string | null;
    file_size_bytes?: number | null;
    sort_order: number;
    created_at?: string;
    updated_at?: string | null;
  }[];
}


export const SAMPLE_PROJECT: Project = {
  id: 1,
  slug: "sample-dholera-metro-city",
  title: "Dholera Metro City — Sample Township",
  status: "Booking Open",
  location: "Dholera SIR, Gujarat",
  price: "₹25.00 Lac onwards",
  plot_size: "150 - 250 Sq. Yd.",
  property_type: "Residential Plot",
  possession: "Ready",
  description:
    "Sample NA/NOC/Title-Clear plotted development in Dholera Special Investment Region (SIR) featuring 18m Main Village Road connectivity, 12m Cross Over Road, 7.5m internal paved roads, landscaped central park, and ready-to-explore interactive layout plan.",
  highlights: [
    "NA / NOC / Title Clear",
    "12m Cross Over Road",
    "Near Dholera International Airport",
    "Gated Township",
    "Landscaped Central Park",
  ],
  amenities: [
    "Club House",
    "Landscaped Park",
    "24x7 Security",
    "Internal Paved Roads",
    "Street Lights",
    "Water Supply",
  ],
  map_url:
    "https://www.google.com/maps?q=Dholera%20SIR%20Gujarat&output=embed",
  is_published: true,
  images: [
    {
      id: 1,
      project_id: 1,
      image_url: "/images/bulk-land/index5.webp",
      alt_text: "Dholera Metro City Sample Township",
      sort_order: 1,
    },
  ],
  brochure: {
    id: 1,
    project_id: 1,
    title: "Dholera Metro City brochure.pdf",
    description:
      "Official layout masterplan, NA/NOC clearance overview, connectivity highlights, and plot investment dossier for Dholera Metro City.",
    file_url: "/samples/sample-layout-plan.pdf",
    original_name: "Dholera Metro City brochure.pdf",
    file_size_bytes: 4684,
  },
  documents: [
    {
      id: 1,
      project_id: 1,
      title: "Dholera Metro City payment plan.pdf",
      doc_type: "Payment Plan",
      file_url: "/samples/sample-layout-plan.pdf",
      original_name: "Dholera Metro City payment plan.pdf",
      file_size_bytes: 4684,
      sort_order: 0,
    },
  ],
};


/* ============================================================
   IMAGE URL
============================================================ */

export function getImageUrl(
  imageUrl?: string | null
): string {

  /*
   * No image
   */
  if (!imageUrl) {
    return "/images/placeholder.jpg";
  }


  /*
   * Internal Docker URL
   *
   * Example:
   *
   * http://backend:8000/uploads/projects/...
   *
   * Never expose this URL to the browser.
   */
  if (
    imageUrl.startsWith(
      "http://backend:8000"
    )
  ) {
    return imageUrl.replace(
      "http://backend:8000",
      PUBLIC_API_URL
    );
  }


  /*
   * Other complete URL
   */
  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) {
    return imageUrl;
  }


  /*
   * Local frontend public asset
   */
  if (
    imageUrl.startsWith("/images/") ||
    imageUrl.startsWith("/samples/")
  ) {
    return imageUrl;
  }


  /*
   * Relative upload path
   *
   * Example:
   *
   * /uploads/projects/dvsdbf/dvsdbf-1.jpg
   *
   * Convert to:
   *
   * http://localhost:8000/uploads/projects/...
   *
   * OR
   *
   * https://api.thehrrealty.com/uploads/projects/...
   */
  return `${PUBLIC_API_URL}${imageUrl}`;
}


/* ============================================================
   GOOGLE MAPS EMBED & EXTERNAL URL NORMALIZER
============================================================ */

/**
 * Convert any pasted Google Maps link (share link, /place/, @lat,lng, ?q=,
 * short URL, or raw <iframe> snippet) into a guaranteed-embeddable URL and
 * preserve a clean external link for "Open in Google Maps".
 */
export function normalizeProjectMapUrls(
  rawMapUrl?: string | null,
  fallbackLocation?: string | null
): { embedUrl: string; externalUrl: string } {
  const defaultQuery = (fallbackLocation || "Dholera SIR, Gujarat").trim();
  const fallbackEmbed = `https://www.google.com/maps?q=${encodeURIComponent(
    defaultQuery
  )}&output=embed`;
  const fallbackExternal = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    defaultQuery
  )}`;

  let cleaned = (rawMapUrl || "").trim();
  if (!cleaned) {
    return { embedUrl: fallbackEmbed, externalUrl: fallbackExternal };
  }

  // Extract src="..." if an entire <iframe ...> HTML snippet was pasted
  const iframeSrcMatch = cleaned.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    cleaned = iframeSrcMatch[1].trim();
  }

  const isHttpUrl = /^https?:\/\//i.test(cleaned);
  if (!isHttpUrl) {
    return {
      embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
        cleaned
      )}&output=embed`,
      externalUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        cleaned
      )}`,
    };
  }

  // Already a Google Maps embeddable URL
  if (
    cleaned.includes("/maps/embed") ||
    /[?&]output=embed(?:&|$)/i.test(cleaned)
  ) {
    return {
      embedUrl: cleaned,
      externalUrl: fallbackExternal,
    };
  }

  // Extract precise !3dLAT!4dLNG coordinates if present
  const dataCoordMatch = cleaned.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (dataCoordMatch) {
    const coords = `${dataCoordMatch[1]},${dataCoordMatch[2]}`;
    return {
      embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
        coords
      )}&output=embed`,
      externalUrl: cleaned,
    };
  }

  // Extract @LAT,LNG coordinates from Google Maps URLs
  const atCoordMatch = cleaned.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atCoordMatch) {
    const coords = `${atCoordMatch[1]},${atCoordMatch[2]}`;
    return {
      embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
        coords
      )}&output=embed`,
      externalUrl: cleaned,
    };
  }

  try {
    const parsed = new URL(cleaned);
    const queryParam =
      parsed.searchParams.get("q") ||
      parsed.searchParams.get("query") ||
      parsed.searchParams.get("ll");

    if (queryParam) {
      return {
        embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
          queryParam
        )}&output=embed`,
        externalUrl: cleaned,
      };
    }

    // Extract place name from /maps/place/<Place+Name>/...
    const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
    if (placeMatch?.[1]) {
      const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
      return {
        embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
          placeName
        )}&output=embed`,
        externalUrl: cleaned,
      };
    }
  } catch {
    // Fall back safely below
  }

  // Non-embeddable share/short links (e.g. maps.app.goo.gl): embed using project location
  return {
    embedUrl: fallbackEmbed,
    externalUrl: cleaned,
  };
}


/* ============================================================
   GET ALL PROJECTS
============================================================ */

export async function getProjects(): Promise<Project[]> {

  try {

    const url =
      `${API_URL}/api/projects`;


    console.log(
      "Loading projects from:",
      url
    );


    const response =
      await fetch(
        url,
        {
          cache: "no-store",
        }
      );


    /*
     * API error
     */
    if (!response.ok) {

      let errorDetails = "";

      try {
        errorDetails =
          await response.text();
      } catch {
        // Ignore parsing error
      }


      console.error(
        "Projects API error:",
        {
          url,
          status: response.status,
          statusText: response.statusText,
          body: errorDetails,
        }
      );


      /*
       * Don't crash the entire
       * projects page.
       */
      return [];
    }


    /*
     * Read JSON
     */
    const raw =
      await response.json();

    const data = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.value)
        ? raw.value
        : null;


    /*
     * Make sure response
     * is an array.
     */
    if (!data) {

      console.error(
        "Invalid projects response.",
        "Expected an array but received:",
        raw
      );

      return [];
    }


    return data;

  } catch (error) {

    console.error(
      "Projects API request failed:",
      error
    );


    /*
     * Keep page renderable
     * if backend is unavailable.
     */
    return [];
  }
}


/* ============================================================
   GET SINGLE PROJECT BY SLUG
============================================================ */

export async function getProject(
  slug: string
): Promise<Project> {

  if (slug === SAMPLE_PROJECT.slug) {
    return SAMPLE_PROJECT;
  }

  try {

    /*
     * IMPORTANT:
     *
     * Backend route is:
     *
     * GET /api/projects/slug/{slug}
     *
     * Example:
     *
     * /api/projects/slug/dvsdbf
     */
    const url =
      `${API_URL}/api/projects/slug/${encodeURIComponent(slug)}`;


    console.log(
      "Loading project from:",
      url
    );


    const response =
      await fetch(
        url,
        {
          cache: "no-store",
        }
      );


    /* ========================================================
       PROJECT NOT FOUND
    ======================================================== */

    if (response.status === 404) {

      console.error(
        `Project not found: ${slug}`
      );

      throw new Error(
        "PROJECT_NOT_FOUND"
      );
    }


    /* ========================================================
       OTHER API ERRORS
    ======================================================== */

    if (!response.ok) {

      let errorDetails = "";

      try {

        errorDetails =
          await response.text();

      } catch {
        // Ignore response parsing error
      }


      console.error(
        "Project API error:",
        {
          url,
          status: response.status,
          statusText: response.statusText,
          body: errorDetails,
        }
      );


      throw new Error(
        `Failed to load project: ${response.status}`
      );
    }


    /* ========================================================
       READ PROJECT JSON
    ======================================================== */

    const data =
      await response.json();


    /* ========================================================
       VALIDATE RESPONSE
    ======================================================== */

    if (
      !data ||
      typeof data !== "object"
    ) {

      console.error(
        "Invalid project response:",
        data
      );

      throw new Error(
        "PROJECT_INVALID_RESPONSE"
      );
    }


    console.log(
      "Project loaded successfully:",
      data
    );


    return data as Project;


  } catch (error) {

    /*
     * Keep the specific
     * not-found error.
     */
    if (
      error instanceof Error &&
      error.message ===
        "PROJECT_NOT_FOUND"
    ) {

      throw error;
    }


    /*
     * Log the real error
     * for debugging.
     */
    console.error(
      `Failed to load project "${slug}":`,
      error
    );


    /*
     * Keep the same error
     * expected by your page.
     */
    throw new Error(
      "PROJECT_LOAD_FAILED"
    );
  }
}