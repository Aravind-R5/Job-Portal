import apiClient from './apiClient';
import tokenService from './tokenService';

export const authService = {
    async login(username, password) {
        const res = await apiClient.post('/auth/login/', { username, password });
        const { user, tokens } = res.data;
        tokenService.setSession(user, tokens);
        return res.data;
    },

    async register(data) {
        const res = await apiClient.post('/auth/register/', data);
        const { user, tokens } = res.data;
        tokenService.setSession(user, tokens);
        return res.data;
    },

    logout() {
        tokenService.clearSession();
    },

    getStoredUser() {
        return tokenService.hasSession() ? tokenService.getUser() : null;
    },

    updateStoredUser(userData) {
        tokenService.setUser(userData);
        return userData;
    },

    async getUsers(params = {}) {
        const res = await apiClient.get('/auth/users/', { params });
        return res.data;
    },

    async updateUserStatus(userId, isActive) {
        const res = await apiClient.patch(`/auth/users/${userId}/`, { is_active: isActive });
        return res.data;
    },

    async deleteUser(userId) {
        const res = await apiClient.delete(`/auth/users/${userId}/`);
        return res.data;
    },
};

export default authService;

