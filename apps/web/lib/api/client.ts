/* global RequestInit, Headers, FormData, Response, fetch */
import { ApiError, NetworkError } from "./errors";
import { getRuntimeConfig } from "@leadmorph-ai/shared";

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const config = getRuntimeConfig();
  // Ensure the endpoint doesn't start with a slash if we use a base url, or just rely on relative paths if not fully qualified
  const baseUrl = config.apiBaseUrl || "/api";
  const url = new URL(
    `${baseUrl}${endpoint}`,
    typeof window !== "undefined" ? window.location.origin : "http://localhost"
  );

  if (options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
  }

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      ...options,
      headers
    });
  } catch (error) {
    throw new NetworkError(
      error instanceof Error ? error.message : "Network error"
    );
  }

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      // Body is not JSON
      throw new ApiError(
        "An unexpected error occurred",
        "UNKNOWN_ERROR",
        response.status
      );
    }

    throw new ApiError(
      errorData?.error?.message || "An API error occurred",
      errorData?.error?.code || "API_ERROR",
      response.status,
      errorData?.error?.details
    );
  }

  return response.json();
}
