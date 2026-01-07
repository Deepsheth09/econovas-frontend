import axios from "axios";
import { store } from "../redux/store";
import { logout, setAccessToken } from "../features/authSlice";
import { toast } from "react-toastify";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_SERVER_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // 🔥 REQUIRED for cookie-based auth!
});

// ----- REQUEST INTERCEPTOR -----
axiosInstance.interceptors.request.use(
  (config) => {
    const token = store.getState().auth?.accessToken;

    // Hybrid mode: still attach access token for now
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ----- RESPONSE INTERCEPTOR -----
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response ? error.response.status : null;

    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // NOTE ❗ NO refreshToken sent in body now
        const res = await axios.post(
          `${import.meta.env.VITE_SERVER_API_BASE_URL}/auth/refresh-token`,
          {}, // 🔥 body is empty now!
          { withCredentials: true } // MUST include cookies
        );

        const newAccessToken = res.data.accessToken;

        store.dispatch(setAccessToken(newAccessToken));

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        store.dispatch(logout());
        localStorage.clear();
        toast.error("Session expired. Please log in again.");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
