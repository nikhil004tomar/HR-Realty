
function getBaseApiUrl(): string {
  if (typeof window === "undefined") {
    return (
      process.env.INTERNAL_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://api.thehrrealty.com"
    );
  }

  const hostname = window.location.hostname;

  if (
    hostname !== "localhost" &&
    hostname !== "127.0.0.1" &&
    !hostname.includes("thehrrealty.com")
  ) {
    return `http://${hostname}:8000`;
  }

  return (
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.thehrrealty.com"
  );
}

const API_URL = getBaseApiUrl().replace(/\/+$/, "");

export default API_URL;
