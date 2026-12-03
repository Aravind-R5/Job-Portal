import axios from 'axios';
import tokenService from './tokenService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor — attach JWT access token
apiClient.interceptors.request.use(
    (config) => {
        const accessToken = tokenService.getAccessToken();
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor — handle 401 & auto-refresh
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = tokenService.getRefreshToken();
                if (refreshToken) {
                    const res = await axios.post(`${API_URL}/auth/token/refresh/`, {
                        refresh: refreshToken,
                    });
                    const newTokens = {
                        access: res.data.access,
                        refresh: res.data.refresh || refreshToken,
                    };
                    tokenService.setTokens(newTokens);
                    originalRequest.headers.Authorization = `Bearer ${newTokens.access}`;
                    return apiClient(originalRequest);
                }
            } catch (refreshError) {
                tokenService.clearSession();
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;

