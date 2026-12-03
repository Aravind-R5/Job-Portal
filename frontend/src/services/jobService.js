import apiClient from './apiClient';

export const jobService = {
    async getJobs(params = {}) {
        const res = await apiClient.get('/jobs/', { params });
        return res.data;
    },

    async getJobById(id) {
        const res = await apiClient.get(`/jobs/${id}/`);
        return res.data;
    },

    async createJob(data) {
        const res = await apiClient.post('/jobs/recruiter/', data);
        return res.data;
    },
};

export default jobService;

