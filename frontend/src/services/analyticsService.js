import apiClient from './apiClient';

export const analyticsService = {
    async getRecruiterStats() {
        const res = await apiClient.get('/analytics/recruiter/');
        return res.data;
    },

    async getAdminDashboardStats() {
        const res = await apiClient.get('/analytics/dashboard/');
        return res.data;
    },
};

export default analyticsService;

