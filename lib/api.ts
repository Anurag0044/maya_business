const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim() || "";
const isDev = process.env.NODE_ENV === "development";

export const NEXT_PUBLIC_API_URL =
  configuredApiUrl || (isDev ? "http://localhost:8000/api/v1" : "");

export const isApiConfigured = Boolean(NEXT_PUBLIC_API_URL);

export interface AuthUser {
  id: string;
  business_id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  is_active: boolean;
  auth_provider?: string;
  email_verified?: boolean;
}

export interface FirebaseAuthPayload {
  id_token: string;
  business_name?: string;
  business_type?: string;
  name?: string;
  phone?: string;
}

export interface FirebaseAuthResponse {
  needs_onboarding: boolean;
  access_token: string | null;
  refresh_token: string | null;
  token_type: string;
  user: AuthUser | null;
}

export class ApiError extends Error {
  status: number;
  errorCode?: string;

  constructor(message: string, status: number, errorCode?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async fetchWithAuth<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    if (!this.baseUrl) {
      throw new ApiError("API base URL is not configured", 503, "API_NOT_CONFIGURED");
    }

    const headers = new Headers(options.headers || {});
    if (
      options.body &&
      options.method &&
      ["POST", "PUT", "PATCH"].includes(options.method.toUpperCase()) &&
      !headers.has("Content-Type")
    ) {
      headers.set("Content-Type", "application/json");
    }

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
        credentials: "include",
      });
    } catch (networkError) {
      throw new ApiError(
        `Unable to reach MAYA API (${
          networkError instanceof Error ? networkError.message : String(networkError)
        })`,
        0,
        "NETWORK_ERROR"
      );
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message =
        (typeof errorData?.message === "string" && errorData.message) ||
        (typeof errorData?.detail === "string" && errorData.detail) ||
        `API Error: ${response.status}`;
      const errorCode =
        typeof errorData?.error_code === "string" ? errorData.error_code : undefined;
      throw new ApiError(message, response.status, errorCode);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async get<T = any>(endpoint: string): Promise<T> {
    return this.fetchWithAuth<T>(endpoint, { method: "GET" });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async post<T = any>(endpoint: string, data?: unknown): Promise<T> {
    return this.fetchWithAuth<T>(endpoint, {
      method: "POST",
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  }
}

export const apiClient = new ApiClient(NEXT_PUBLIC_API_URL);

export async function exchangeFirebaseToken(
  payload: FirebaseAuthPayload
): Promise<FirebaseAuthResponse> {
  return apiClient.post<FirebaseAuthResponse>("/auth/firebase", payload);
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  return apiClient.get<AuthUser>("/auth/me");
}

export async function logoutBackend(): Promise<void> {
  if (!isApiConfigured) return;
  try {
    await apiClient.post<void>("/auth/logout");
  } catch {
    // Best-effort backend cookie clearing; local session cleanup still runs.
  }
}
