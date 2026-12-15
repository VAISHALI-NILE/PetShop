import axios from "axios";

export const TOKEN_KEY = "token";
export const AUTH_EXPIRED_EVENT = "petshop:auth-expired";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const client = axios.create({ timeout: 30000 });

// Single entry point for backend calls. Resolves with the response body or
// throws an ApiError with a message that is safe to show to the user.
export async function request(method, url, data) {
  const token = localStorage.getItem(TOKEN_KEY);
  try {
    const response = await client.request({
      method,
      url,
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      const { status, data: body } = error.response;
      if (status === 401 && token) {
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }
      const message =
        (body && typeof body.message === "string" && body.message) ||
        (status >= 500
          ? "The store is having trouble right now. Please try again shortly."
          : "Something went wrong. Please try again.");
      throw new ApiError(message, status);
    }
    throw new ApiError(
      "Can't reach the store right now. Check your connection and try again.",
      0
    );
  }
}

export const api = {
  get: (url) => request("get", url),
  post: (url, data) => request("post", url, data),
  put: (url, data) => request("put", url, data),
  delete: (url) => request("delete", url),
};
