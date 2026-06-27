/**
 * Axios API client with JWT token injection and refresh logic.
 */
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api: AxiosInstance = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// Inject access token on every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 — attempt token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: string) => void; reject: (reason?: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers) originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = typeof window !== "undefined" ? localStorage.getItem("refresh_token") : null;

      if (!refreshToken) {
        isRefreshing = false;
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          window.location.href = "/auth/login";
        }
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/api/v1/auth/token/refresh/`, { refresh: refreshToken });
        const newAccessToken = data.access;
        localStorage.setItem("access_token", newAccessToken);
        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);
        if (originalRequest.headers) originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        if (typeof window !== "undefined") window.location.href = "/auth/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login/", { email, password }),
  registerTourist: (data: object) =>
    api.post("/auth/register/tourist/", data),
  registerVendor: (data: object) =>
    api.post("/auth/register/vendor/", data),
  logout: (refresh: string) =>
    api.post("/auth/logout/", { refresh }),
  getMe: () => api.get("/auth/me/"),
  updateMe: (data: object) => api.patch("/auth/me/", data),
  changePassword: (data: object) => api.post("/auth/change-password/", data),
  requestPasswordReset: (email: string) =>
    api.post("/auth/password-reset/", { email }),
  confirmPasswordReset: (data: object) =>
    api.post("/auth/password-reset/confirm/", data),
};

// ---------------------------------------------------------------------------
// Listings
// ---------------------------------------------------------------------------
export const listingsApi = {
  getHotels: (params?: object) => api.get("/listings/hotels/", { params }),
  getHotel: (slug: string) => api.get(`/listings/hotels/${slug}/`),
  createHotel: (data: object) => api.post("/listings/hotels/create/", data),
  getMyHotels: (params?: object) => api.get("/listings/hotels/mine/", { params }),

  getTours: (params?: object) => api.get("/listings/tours/", { params }),
  getTour: (slug: string) => api.get(`/listings/tours/${slug}/`),
  createTour: (data: object) => api.post("/listings/tours/create/", data),
  getMyTours: (params?: object) => api.get("/listings/tours/mine/", { params }),

  getRestaurants: (params?: object) => api.get("/listings/restaurants/", { params }),
  getRestaurant: (slug: string) => api.get(`/listings/restaurants/${slug}/`),
  createRestaurant: (data: object) => api.post("/listings/restaurants/create/", data),
  getMyRestaurants: (params?: object) => api.get("/listings/restaurants/mine/", { params }),

  uploadImages: (listingType: string, listingId: string, formData: FormData) =>
    api.post(`/listings/images/${listingType}/${listingId}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getListingImages: (listingType: string, listingId: string) =>
    api.get(`/listings/images/${listingType}/${listingId}/`),
  deleteListingImage: (listingType: string, listingId: string, imageId: string) =>
    api.delete(`/listings/images/${listingType}/${listingId}/?image_id=${imageId}`),
  setPrimaryImage: (listingType: string, listingId: string, imageId: string) =>
    api.patch(`/listings/images/${listingType}/${listingId}/primary/`, { image_id: imageId }),
  approveListing: (listingType: string, listingId: string) =>
    api.post(`/listings/admin/approve/${listingType}/${listingId}/`),
};

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------
export const bookingsApi = {
  bookHotel: (data: object) => api.post("/bookings/hotel/", data),
  bookTour: (data: object) => api.post("/bookings/tour/", data),
  bookRestaurant: (data: object) => api.post("/bookings/restaurant/", data),
  getMyBookings: (params?: object) => api.get("/bookings/mine/", { params }),
  getBooking: (id: string) => api.get(`/bookings/${id}/`),
  cancelBooking: (id: string, reason: string) =>
    api.post(`/bookings/${id}/cancel/`, { reason }),
  getVendorBookings: (params?: object) => api.get("/bookings/vendor/", { params }),
  confirmBooking: (id: string) => api.post(`/bookings/vendor/${id}/confirm/`),
  getAdminBookings: (params?: object) => api.get("/bookings/admin/all/", { params }),
};

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------
export const paymentsApi = {
  initiateStripe: (bookingId: string) =>
    api.post(`/payments/stripe/initiate/${bookingId}/`),
  initiateMpesa: (bookingId: string, phoneNumber: string) =>
    api.post(`/payments/mpesa/initiate/${bookingId}/`, { phone_number: phoneNumber }),
};

// ---------------------------------------------------------------------------
// AI Planner
// ---------------------------------------------------------------------------
export const aiPlannerApi = {
  generate: (data: object) => api.post("/ai-planner/generate/", data),
  getMyPlans: () => api.get("/ai-planner/plans/"),
  getPlan: (id: string) => api.get(`/ai-planner/plans/${id}/`),
  savePlan: (id: string) => api.post(`/ai-planner/plans/${id}/save/`),
  deletePlan: (id: string) => api.delete(`/ai-planner/plans/${id}/`),
};

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export const reviewsApi = {
  create: (data: object) => api.post("/reviews/create/", data),
  getListingReviews: (listingType: string, listingId: string, params?: object) =>
    api.get(`/reviews/${listingType}/${listingId}/`, { params }),
  replyToReview: (reviewId: string, reply: string) =>
    api.post(`/reviews/${reviewId}/reply/`, { reply }),
};

// ---------------------------------------------------------------------------
// Offers
// ---------------------------------------------------------------------------
export const offersApi = {
  getActive: (params?: object) => api.get("/offers/active/", { params }),
  create: (data: object) => api.post("/offers/create/", data),
  getMine: (params?: object) => api.get("/offers/mine/", { params }),
  validatePromo: (promoCode: string) =>
    api.post("/offers/validate/", { promo_code: promoCode }),
};

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export const notificationsApi = {
  getAll: () => api.get("/notifications/"),
  getUnreadCount: () => api.get("/notifications/unread-count/"),
  markAllRead: () => api.post("/notifications/mark-all-read/"),
  markRead: (id: string) => api.post(`/notifications/${id}/read/`),
};

// ---------------------------------------------------------------------------
// Government
// ---------------------------------------------------------------------------
export const governmentApi = {
  getOverview: () => api.get("/government/overview/"),
  getTopDestinations: () => api.get("/government/top-destinations/"),
  getBookingTrends: () => api.get("/government/booking-trends/"),
  getVendors: () => api.get("/government/vendors/"),
};

// ---------------------------------------------------------------------------
// Admin Management
// ---------------------------------------------------------------------------
export const adminManagementApi = {
  // Listings
  getAllListings: (type: "hotel" | "tour_operator" | "restaurant", params?: object) =>
    api.get(`/listings/admin/all/${type}/`, { params }),
  getListing: (type: string, id: string) =>
    api.get(`/listings/admin/manage/${type}/${id}/`),
  createListing: (type: string, data: object) =>
    api.post(`/listings/admin/create/${type}/`, data),
  updateListing: (type: string, id: string, data: object) =>
    api.patch(`/listings/admin/manage/${type}/${id}/`, data),
  deleteListing: (type: string, id: string) =>
    api.delete(`/listings/admin/manage/${type}/${id}/`),
  approveListing: (type: string, id: string, action: "approve" | "reject") =>
    api.post(`/listings/admin/approve/${type}/${id}/`, { action }),
  // Vendors
  getAllVendors: (params?: object) => api.get("/auth/admin/vendors/all/", { params }),
  approveVendor: (id: string, data: { is_approved: boolean; rejection_reason?: string }) =>
    api.patch(`/auth/admin/vendors/${id}/approve/`, data),
  toggleVendorActive: (id: string) =>
    api.post(`/auth/admin/vendors/${id}/toggle-active/`),
};

export default api;
