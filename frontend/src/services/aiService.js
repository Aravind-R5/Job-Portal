import apiClient from './apiClient';

export const aiService = {
    async getRecommendedJobs() {
        const res = await apiClient.get('/ai/recommended-jobs/');
        return res.data;
    },

    async getRankedApplicants(jobId) {
        const res = await apiClient.get(`/ai/jobs/${jobId}/ranked-applicants/`);
        return res.data;
    },

    async uploadProfileResume(file) {
        const formData = new FormData();
        formData.append('resume', file);
        const res = await apiClient.patch('/jobs/profile/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },
};

export default aiService;
