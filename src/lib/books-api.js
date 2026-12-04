import { authClient } from "@/lib/auth-client";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

async function request(path, options = {}) {
  const { authenticated = false, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers || {});

  if (fetchOptions.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const { data, error } = await authClient.$fetch("/token");
    if (error || !data?.token) {
      throw new Error(error?.message || "Please sign in to continue.");
    }
    headers.set("Authorization", `Bearer ${data.token}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
      credentials: "include",
    });
  } catch {
    throw new Error(`Could not connect to the library API at ${API_BASE_URL}.`);
  }

  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || `Request failed (${response.status}).`);
  }
  return payload;
}

export function getBooks({ mine = false } = {}) {
  return request(mine ? "/books?mine=true" : "/books", {
    authenticated: mine,
  });
}

export function getBook(id) {
  return request(`/books/${encodeURIComponent(id)}`);
}

export function addBook(book) {
  return request("/books", {
    method: "POST",
    body: JSON.stringify(book),
    authenticated: true,
  });
}

export function updateBook(id, book) {
  return request(`/books/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(book),
    authenticated: true,
  });
}

export function deleteBook(id) {
  return request(`/books/${encodeURIComponent(id)}`, {
    method: "DELETE",
    authenticated: true,
  });
}

export function getBorrows() {
  return request("/borrows", { authenticated: true });
}

export function addBorrow(borrow) {
  return request("/borrows", {
    method: "POST",
    body: JSON.stringify(borrow),
    authenticated: true,
  });
}

export function returnBorrow(id) {
  return request(`/borrows/${encodeURIComponent(id)}`, {
    method: "DELETE",
    authenticated: true,
  });
}

export function unwrapList(payload, key) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export function unwrapItem(payload, key) {
  return payload?.[key] || payload?.data || payload;
}

export function bookId(book) {
  return book?._id || book?.id;
}
