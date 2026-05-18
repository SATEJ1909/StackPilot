const trimTrailingSlashes = (value: string) => value.replace(/\/+$/, "");

const normalizeApiUrl = (value: string) => {
  const trimmed = trimTrailingSlashes(value);

  if (/\/api\/v1$/.test(trimmed)) {
    return trimmed;
  }

  return `${trimmed}/api/v1`;
};

export const API_BASE_URL = normalizeApiUrl(
  process.env.NEXT_PUBLIC_API_URL || "https://stackpilot-oiys.onrender.com",
);

export const SOCKET_BASE_URL =
  (process.env.NEXT_PUBLIC_SOCKET_URL &&
    trimTrailingSlashes(process.env.NEXT_PUBLIC_SOCKET_URL)) ||
  API_BASE_URL.replace(/\/api\/v1\/?$/, "");

export const getGithubAuthUrl = () => {
  const url = new URL(`${API_BASE_URL}/auth/github`);

  if (typeof window !== "undefined") {
    url.searchParams.set("redirect_origin", window.location.origin);
  }

  return url.toString();
};
