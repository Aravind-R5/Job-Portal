import apiClient from './apiClient';

export const profileService = {
    async getUserProfile() {
        const res = await apiClient.get('/auth/profile/');
        return res.data;
    },

    async updateUserProfile(data) {
        const res = await apiClient.put('/auth/profile/', data);
        return res.data;
    },

    async getCandidateProfile() {
        const res = await apiClient.get('/jobs/profile/');
        return res.data;
    },

    async updateCandidateProfile(data) {
        const res = await apiClient.put('/jobs/profile/', data);
        return res.data;
    },

    async getFullProfile() {
        const [userProfile, candidateProfile] = await Promise.all([
            this.getUserProfile(),
            this.getCandidateProfile(),
        ]);
        return { userProfile, candidateProfile };
    },

    async updateFullProfile(userProfileData, candidateProfileData) {
        const [userProfile, candidateProfile] = await Promise.all([
            this.updateUserProfile(userProfileData),
            this.updateCandidateProfile(candidateProfileData),
        ]);
        return { userProfile, candidateProfile };
    },
};

export default profileService;

