import axiosInstance from "../api/axiosInstance";

export const getCategoriesApi = () => axiosInstance.get("/categories");

export const createCategoryApi = (data) =>
  axiosInstance.post("/categories", data);

export const updateCategoryApi = (id, data) =>
  axiosInstance.put(`/categories/${id}`, data);

export const deleteCategoryApi = (id) =>
  axiosInstance.delete(`/categories/${id}`);

export const hideSystemCategoryApi = (systemCategoryId, hide = true) =>
  axiosInstance.post("/categories/hide", { systemCategoryId, hide });
