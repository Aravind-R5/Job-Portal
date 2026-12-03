import apiClient from './apiClient';

export const applicationService = {
    async applyForJob({ jobId, resume, coverLetter }) {
        const formData = new FormData();
        formData.append('job', jobId);
        formData.append('resume', resume);
        if (coverLetter) {
            formData.append('cover_letter', coverLetter);
        }

        const res = await apiClient.post('/jobs/apply/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },

    async getMyApplications() {
        const res = await apiClient.get('/jobs/applications/');
        return res.data;
    },

    async getJobApplicants(jobId) {
        const res = await apiClient.get(`/jobs/${jobId}/applicants/`);
        return res.data;
    },

    async updateApplicationStatus(applicationId, status) {
        const res = await apiClient.patch(`/jobs/applications/${applicationId}/status/`, { status });
        return res.data;
    },
};

export default applicationService;

