import { useState, useEffect } from 'react';
import { profileService } from '../../services';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { HiUser, HiPencil } from 'react-icons/hi2';

export default function CandidateProfile() {
    const { user, updateUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [userForm, setUserForm] = useState({});
    const [profileForm, setProfileForm] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { userProfile, candidateProfile } = await profileService.getFullProfile();
                setUserForm(userProfile);
                setProfile(candidateProfile);
                setProfileForm(candidateProfile);
            } catch (err) {
                console.error('Failed to fetch profile:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { userProfile } = await profileService.updateFullProfile(
                {
                    first_name: userForm.first_name,
                    last_name: userForm.last_name,
                    email: userForm.email,
                    phone: userForm.phone,
                    bio: userForm.bio,
                },
                {
                    headline: profileForm.headline,
                    summary: profileForm.summary,
                    experience_years: profileForm.experience_years,
                    skills: profileForm.skills,
                    education: profileForm.education,
                    linkedin_url: profileForm.linkedin_url,
                    github_url: profileForm.github_url,
                    portfolio_url: profileForm.portfolio_url,
                    location: profileForm.location,
                }
            );
            updateUser({ ...user, ...userProfile });
            toast.success('Profile updated successfully!');
        } catch {
            toast.error('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="glass-card p-8">
                    <div className="skeleton h-8 w-48 mb-6" />
                    <div className="space-y-4">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="skeleton h-12 w-full" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="mb-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                    Candidate Identity
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-surface-900">
                    My <span className="text-primary-600">Profile</span>
                </h1>
                <p className="text-surface-600 text-sm mt-1">Manage your personal info and career background</p>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                <div className="grid lg:grid-cols-2 gap-6 items-start">
                    <div className="glass-card p-6 sm:p-8">
                        <h2 className="font-display text-lg font-bold text-surface-900 flex items-center gap-2 mb-5">
                            <HiUser className="w-5 h-5 text-primary-500" /> Personal Info
                        </h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">First Name</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={userForm.first_name || ''}
                                    onChange={(e) => setUserForm({ ...userForm, first_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="input-label">Last Name</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={userForm.last_name || ''}
                                    onChange={(e) => setUserForm({ ...userForm, last_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="input-label">Email</label>
                                <input
                                    type="email"
                                    className="input-field"
                                    value={userForm.email || ''}
                                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="input-label">Phone</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={userForm.phone || ''}
                                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="input-label">Bio</label>
                            <textarea
                                className="input-field h-28 resize-none"
                                value={userForm.bio || ''}
                                onChange={(e) => setUserForm({ ...userForm, bio: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="glass-card p-6 sm:p-8">
                        <h2 className="font-display text-lg font-bold text-surface-900 flex items-center gap-2 mb-5">
                            <HiPencil className="w-5 h-5 text-accent-500" /> Professional Info
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="input-label">Headline</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="e.g. Full Stack Developer"
                                    value={profileForm.headline || ''}
                                    onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="input-label">Summary</label>
                                <textarea
                                    className="input-field h-24 resize-none"
                                    value={profileForm.summary || ''}
                                    onChange={(e) => setProfileForm({ ...profileForm, summary: e.target.value })}
                                />
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="input-label">Years of Experience</label>
                                    <input
                                        type="number"
                                        className="input-field"
                                        min="0"
                                        value={profileForm.experience_years || 0}
                                        onChange={(e) =>
                                            setProfileForm({
                                                ...profileForm,
                                                experience_years: parseInt(e.target.value, 10) || 0,
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="input-label">Location</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        value={profileForm.location || ''}
                                        onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="input-label">Skills (Comma-Separated)</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="React, Python, Django"
                                    value={profileForm.skills || ''}
                                    onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="input-label">Education</label>
                                <textarea
                                    className="input-field h-20 resize-none"
                                    value={profileForm.education || ''}
                                    onChange={(e) => setProfileForm({ ...profileForm, education: e.target.value })}
                                />
                            </div>
                            <div className="grid sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="input-label">LinkedIn</label>
                                    <input
                                        type="url"
                                        className="input-field"
                                        value={profileForm.linkedin_url || ''}
                                        onChange={(e) => setProfileForm({ ...profileForm, linkedin_url: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="input-label">GitHub</label>
                                    <input
                                        type="url"
                                        className="input-field"
                                        value={profileForm.github_url || ''}
                                        onChange={(e) => setProfileForm({ ...profileForm, github_url: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="input-label">Portfolio</label>
                                    <input
                                        type="url"
                                        className="input-field"
                                        value={profileForm.portfolio_url || ''}
                                        onChange={(e) => setProfileForm({ ...profileForm, portfolio_url: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <button type="submit" disabled={saving} className="btn-primary w-full py-3.5">
                    {saving ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        'Save Profile'
                    )}
                </button>
            </form>
        </div>
    );
}
