import API_URL from "@/lib/api";

const PUBLIC_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.thehrrealty.com";

export type MapCategory = "all" | "tp" | "sub_tp" | "master";

export interface SiteMap {
  id: number;
  title: string;
  description: string | null;
  image: string | null;
  category: "tp" | "sub_tp" | "master";
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

// ==========================================================
// IMAGE & PDF URL RESOLVERS
// ==========================================================

export function isPdfFile(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.trim().toLowerCase().split("?")[0];
  return clean.endsWith(".pdf");
}

export function getMapImageUrl(imageUrl?: string | null): string {
  if (!imageUrl) {
    return "/Location_Map_DMC-3.jpg";
  }

  const cleanUrl = imageUrl.trim();

  if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
    if (cleanUrl.includes("backend:8000")) {
      return cleanUrl.replace("http://backend:8000", API_URL);
    }
    if (cleanUrl.includes("127.0.0.1:8000")) {
      return cleanUrl.replace("http://127.0.0.1:8000", API_URL);
    }
    return cleanUrl;
  }

  return `${API_URL}${cleanUrl.startsWith("/") ? cleanUrl : `/${cleanUrl}`}`;
}

// ==========================================================
// DEFAULT CURATED DHOLERA SIR MAPS (TP, Sub-TP & Master)
// ==========================================================

export const DEFAULT_MAPS: SiteMap[] = [
  // --------------------------------------------------------
  // TP MAPS (Town Planning Schemes 1 to 6)
  // --------------------------------------------------------
  {
    id: 101,
    title: "TP 1 Map - Town Planning Scheme 1",
    description:
      "Town Planning Scheme 1 covers central urban living, primary commercial corridors, high-density residential zones, and direct access to the Ahmedabad-Dholera Expressway.",
    image: "/images/DHOLERAMAP1.png",
    category: "tp",
    display_order: 1,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 102,
    title: "TP 2 Map - Town Planning Scheme 2 (Activation Area)",
    description:
      "The prime Activation Area of Dholera SIR encompassing 22.5 sq km. Features underground utilities, ABCD Building, smart water and power networks, and premium plotted sectors.",
    image: "/images/bulk-land/Dholera-City-Map.png",
    category: "tp",
    display_order: 2,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 103,
    title: "TP 3 Map - Town Planning Scheme 3",
    description:
      "Knowledge and IT Corridor. Designed for universities, research institutions, healthcare facilities, and integrated corporate residential townships.",
    image: "/images/DHOLERAMAP2.png",
    category: "tp",
    display_order: 3,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 104,
    title: "TP 4 Map - Town Planning Scheme 4",
    description:
      "Mega Solar and Clean Energy Corridor. Houses critical infrastructure for renewable power generation, green buffers, and light industrial clusters.",
    image: "/images/bulk-land/master-plan-of-dholera.jpg",
    category: "tp",
    display_order: 4,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 105,
    title: "TP 5 Map - Town Planning Scheme 5",
    description:
      "Dedicated Heavy Industry, logistics and manufacturing sectors connected to the Dedicated Freight Corridor (DFC) rail network and internal arterial roads.",
    image: "/images/DHOLERAMAP1.png",
    category: "tp",
    display_order: 5,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 106,
    title: "TP 6 Map - Town Planning Scheme 6",
    description:
      "Port and coastal logistics zone. Strategically situated to leverage Gulf of Khambhat maritime access and surrounding industrial hubs.",
    image: "/Location_Map_DMC-3.jpg",
    category: "tp",
    display_order: 6,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },

  // --------------------------------------------------------
  // SUB-TP MAPS (Sub Town Planning Schemes)
  // --------------------------------------------------------
  {
    id: 201,
    title: "Sub-TP 1A Map - Northern Residential Sectors",
    description:
      "Sub-scheme of TP 1 highlighting planned residential plot layouts, community centers, green recreation parks, and 30-meter wide sector roads.",
    image: "/images/DHOLERAMAP1.png",
    category: "sub_tp",
    display_order: 7,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 202,
    title: "Sub-TP 1B Map - Commercial & Mixed Use Spine",
    description:
      "Detailed sub-plan of TP 1 focusing on high-density commercial spaces, business districts, and transit-oriented development adjacent to mass transit lines.",
    image: "/images/DHOLERAMAP2.png",
    category: "sub_tp",
    display_order: 8,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 203,
    title: "Sub-TP 2A Map - Activation Zone (East Hub)",
    description:
      "The core operational zone containing the Administrative and Business Centre for Dholera (ABCD), smart grid substation, and ready-to-build industrial plots.",
    image: "/images/bulk-land/Dholera-City-Map.png",
    category: "sub_tp",
    display_order: 9,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 204,
    title: "Sub-TP 2B Map - Activation Zone (West Hub)",
    description:
      "Western sub-scheme of TP 2 featuring manufacturing plots, integrated logistics warehousing, water treatment plants, and smart utility ducting corridors.",
    image: "/images/bulk-land/master-plan-of-dholera.jpg",
    category: "sub_tp",
    display_order: 10,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 205,
    title: "Sub-TP 3A Map - Institutional & Innovation Hub",
    description:
      "Sub-sector dedicated to educational campuses, technology incubation facilities, specialized training institutes, and student housing.",
    image: "/images/DHOLERAMAP2.png",
    category: "sub_tp",
    display_order: 11,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 206,
    title: "Sub-TP 4A Map - Solar Park Infrastructure",
    description:
      "Detailed zoning layout for Dholera's multi-gigawatt ultra-mega solar power development, transmission sub-stations, and security buffer perimeters.",
    image: "/Location_Map_DMC-3.jpg",
    category: "sub_tp",
    display_order: 12,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },

  // --------------------------------------------------------
  // MASTER & REGIONAL MAPS
  // --------------------------------------------------------
  {
    id: 301,
    title: "Dholera SIR Master Development Plan (DP)",
    description:
      "Overall 920 sq km master development plan outlining the 6 Town Planning Schemes, coastal regulation zones, expressway networks, and greenfield boundaries.",
    image: "/images/bulk-land/master-plan-of-dholera.jpg",
    category: "master",
    display_order: 13,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 302,
    title: "Dholera Regional Connectivity & Airport Map",
    description:
      "Connectivity schematic showing the Ahmedabad-Dholera Expressway (NH 751), upcoming Dholera International Airport at Navagam, and DFC rail links.",
    image: "/Location_Map_DMC-3.jpg",
    category: "master",
    display_order: 14,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 303,
    title: "22 Villages Integration Map",
    description:
      "Comprehensive village-level map showing all 22 villages notified under the Dholera Special Investment Region Development Authority (DSIRDA).",
    image: "/22village.png",
    category: "master",
    display_order: 15,
    is_published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// ==========================================================
// GET MAPS API
// ==========================================================

export async function getMaps(category?: string): Promise<SiteMap[]> {
  try {
    const url = new URL(`${API_URL}/api/maps`);
    if (category && category !== "all") {
      url.searchParams.set("category", category);
    }

    const response = await fetch(url.toString(), {
      cache: "no-store",
    });

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (error) {
    console.warn("Maps API fetch failed, using curated fallback:", error);
  }

  // Filter curated default maps
  if (category && category !== "all") {
    return DEFAULT_MAPS.filter((m) => m.category === category);
  }

  return DEFAULT_MAPS;
}
