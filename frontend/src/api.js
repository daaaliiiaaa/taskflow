import { API } from "./config";

const TOKEN_KEY = "taskflow.token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

function messageFrom(data, status) {
  if (!data || !data.detail) return `Something went wrong (${status})`;
  if (typeof data.detail === "string") return data.detail;
  // FastAPI validation errors: a list of { loc, msg }
  return data.detail.map((d) => d.msg.replace(/^Value error, /, "")).join(". ");
}

// Every request to the backend goes through here.
export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = new URLSearchParams(form);
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error("Can't reach the server. It may be waking up, try again in a few seconds.");
  }

  if (res.status === 401 && token) {
    clearToken();
    window.dispatchEvent(new Event("taskflow:logout"));
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(messageFrom(data, res.status));
  return data;
}
