/** Build the public origin from the incoming request (Host header), not Next's internal URL. */
export function getRequestOrigin(request: Request): string {
  const host = request.headers.get("host");
  if (!host) {
    return new URL(request.url).origin;
  }

  const forwardedProto = request.headers.get("x-forwarded-proto");
  const proto =
    forwardedProto === "https" || forwardedProto === "http"
      ? forwardedProto
      : request.headers.get("x-forwarded-ssl") === "on"
        ? "https"
        : "http";

  return `${proto}://${host}`;
}

export function requestUrl(request: Request, pathname: string): URL {
  return new URL(pathname, getRequestOrigin(request));
}

export function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto === "https") return true;
  if (forwardedProto === "http") return false;
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}
