const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

type ApiEnvelope<T> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  errors?: string[];
};

export class ApiRequestError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Endpoints where a 401 means "bad credentials" / "no session" rather than
// "access token expired" — a refresh attempt would be pointless noise here.
const AUTH_ENTRY_POINTS = new Set(["/admin/login", "/admin/refresh-token"]);

// Every request carries cookies (credentials: "include") so the backend's
// httpOnly adminAccessToken/adminRefreshToken cookies are sent automatically.
// On a 401 from a protected endpoint it transparently calls the admin
// refresh endpoint once and retries the original request.
async function request<T>(
  path: string,
  options: RequestInit = {},
  allowRetry = true,
): Promise<T> {
  // A FormData body (product image uploads) must NOT get a manual
  // Content-Type — fetch sets its own, including the multipart boundary,
  // only when the header is left absent.
  const isFormData = options.body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: isFormData ? options.headers : { "Content-Type": "application/json", ...options.headers },
  });

  if (res.status === 401 && allowRetry && !AUTH_ENTRY_POINTS.has(path)) {
    const refreshRes = await fetch(`${API_URL}/admin/refresh-token`, {
      method: "POST",
      credentials: "include",
    });
    if (refreshRes.ok) {
      return request<T>(path, options, false);
    }
  }

  const body = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      body?.message ?? "Something went wrong. Please try again.",
    );
  }

  return (body as ApiEnvelope<T>).data;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PATCH",
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
