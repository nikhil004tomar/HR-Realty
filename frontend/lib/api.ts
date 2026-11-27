function getBaseApiUrl(): string {
  if (typeof window === "undefined") {
    return process.env.INTERNAL_API_URL || "http://127.0.0.1:8000";
  }

  const hostname = window.location.hostname;

  // If accessed from a mobile phone or another device on the local network (e.g., 10.54.143.94 or 192.168.x.x)
  if (
    hostname !== "localhost" &&
    hostname !== "127.0.0.1" &&
    !hostname.includes("thehrrealty.com")
  ) {
    return `http://${hostname}:8000`;
  }

  return process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
}

const API_URL = getBaseApiUrl();

export default API_URL;
