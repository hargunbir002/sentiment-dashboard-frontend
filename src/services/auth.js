import axios from "axios";

const KEY = "sd_auth";

export const getAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
};
export const getToken = () => getAuth()?.token || null;
export const setAuth = (data) => localStorage.setItem(KEY, JSON.stringify(data));
export const clearAuth = () => localStorage.removeItem(KEY);

// Separate client: no token interceptor needed for login/register
const authApi = axios.create({ baseURL: "http://localhost:8080/api/auth" });

export const login = (username, password) => authApi.post("/login", { username, password });
export const register = (username, email, password) =>
  authApi.post("/register", { username, email, password });