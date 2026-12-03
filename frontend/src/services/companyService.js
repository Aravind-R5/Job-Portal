import apiClient from './apiClient';

export const companyService = {
    async getCompanies() {
        const res = await apiClient.get('/jobs/companies/');
        return res.data;
    },

    async createCompany(data) {
        const res = await apiClient.post('/jobs/companies/', data);
        return res.data;
    },

    async updateCompany(id, data) {
        const res = await apiClient.put(`/jobs/companies/${id}/`, data);
        return res.data;
    },

    async deleteCompany(id) {
        const res = await apiClient.delete(`/jobs/companies/${id}/`);
        return res.data;
    },
};

export default companyService;

