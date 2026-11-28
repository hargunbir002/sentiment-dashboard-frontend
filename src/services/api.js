import axios from "axios";
import { getToken, clearAuth } from "./auth";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the login token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is expired/invalid, clear it and go back to the login page
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      clearAuth();
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

// Products
export const getProducts = () => api.get("/products");
export const getProductSummary = (id) => api.get(`/products/${id}/summary`);
export const compareProducts = (ids) =>
  api.get("/products/compare", { params: { ids: ids.join(",") } });

// Reviews
export const createReview = (review) => api.post("/reviews", review);
export const uploadReviewsCsv = (file, productId) => {
  const form = new FormData();
  form.append("file", file);
  if (productId) form.append("productId", productId);
  return api.post("/reviews/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const deleteReview = (id) => api.delete(`/reviews/${id}`);
export const getReviewDetails = (params) =>
  api.get("/reviews/details", { params });

// Analytics
export const getSummary = () => api.get("/analytics/summary");
export const getSentimentDistribution = () =>
  api.get("/analytics/sentiment-distribution");
export const getTrend = () => api.get("/analytics/trend");
export const getProductSentiment = () =>
  api.get("/analytics/product-sentiment");
export const getRatingVsSentiment = () =>
  api.get("/analytics/rating-vs-sentiment");
export const getKeywords = (limit = 10) =>
  api.get("/analytics/keywords", { params: { limit } });
export const downloadReport = (path, params) =>
  api.get(path, { params, responseType: "blob" });
export const getAspects = (productId) =>
  api.get("/analytics/aspects", { params: productId ? { productId } : {} });

export default api;