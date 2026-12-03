import { useState, useEffect } from 'react';
import { companyService } from '../../services';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';
import { HiBuildingOffice2, HiPlusCircle, HiPencil, HiTrash } from 'react-icons/hi2';

export default function ManageCompanies() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState({
        name: '',
        description: '',
        website: '',
        location: '',
        industry: '',
        size: '',
        founded: '',
    });

    const fetchCompanies = async () => {
        try {
            const data = await companyService.getCompanies();
            setCompanies(data.results || data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const openCreate = () => {
        setEditId(null);
        setForm({ name: '', description: '', website: '', location: '', industry: '', size: '', founded: '' });
        setShowModal(true);
    };

    const openEdit = (company) => {
        setEditId(company.id);
        setForm({
            name: company.name,
            description: company.description || '',
            website: company.website || '',
            location: company.location || '',
            industry: company.industry || '',
            size: company.size || '',
            founded: company.founded || '',
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = { ...form };
            if (!data.founded) delete data.founded;
            if (editId) {
                await companyService.updateCompany(editId, data);
                toast.success('Company updated!');
            } else {
                await companyService.createCompany(data);
                toast.success('Company created!');
            }
            setShowModal(false);
            fetchCompanies();
        } catch {
            toast.error('Failed to save company');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this company? All its jobs will also be deleted.')) return;
        try {
            await companyService.deleteCompany(id);
            toast.success('Company deleted');
            fetchCompanies();
        } catch {
            toast.error('Failed to delete');
        }
    };

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    return (
        <div className="page-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                        Organizations
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-surface-900">
                        My <span className="text-primary-600">Companies</span>
                    </h1>
                </div>
                <button onClick={openCreate} className="btn-accent rounded-full self-start sm:self-auto">
                    <HiPlusCircle className="w-5 h-5" /> Add Company
                </button>
            </div>

            {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="glass-card p-6">
                            <div className="skeleton h-6 w-48 mb-2" />
                            <div className="skeleton h-4 w-32" />
                        </div>
                    ))}
                </div>
            ) : companies.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiBuildingOffice2 className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                    <p className="font-display text-xl font-bold text-surface-900 mb-2">No companies yet</p>
                    <p className="text-surface-600 text-sm mb-6">Create a company profile to start posting jobs</p>
                    <button onClick={openCreate} className="btn-primary rounded-full">
                        Create Company
                    </button>
                </div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {companies.map((company) => (
                        <div key={company.id} className="glass-card-hover p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
                                        <HiBuildingOffice2 className="w-6 h-6 text-primary-500" />
                                    </div>
                                    <div>
                                        <h3 className="font-display text-lg font-bold text-surface-900">{company.name}</h3>
                                        <p className="text-xs text-surface-600">
                                            {company.industry || 'General'} • {company.location || 'Global'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => openEdit(company)}
                                        className="p-2 rounded-lg text-surface-600 hover:text-surface-900 hover:bg-slate-100"
                                    >
                                        <HiPencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(company.id)}
                                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                                    >
                                        <HiTrash className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            {company.description && (
                                <p className="text-sm text-surface-700 mt-4 line-clamp-2">{company.description}</p>
                            )}
                            <p className="font-mono text-[10px] uppercase tracking-wider text-primary-600 font-semibold mt-3">
                                {company.job_count || 0} Active Jobs
                            </p>
                        </div>
                    ))}
                </div>
            )}

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editId ? 'Edit Company' : 'New Company'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="input-label">Company Name *</label>
                        <input
                            type="text"
                            className="input-field"
                            value={form.name}
                            onChange={update('name')}
                            required
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="input-label">Industry</label>
                            <input
                                type="text"
                                className="input-field"
                                value={form.industry}
                                onChange={update('industry')}
                            />
                        </div>
                        <div>
                            <label className="input-label">Location</label>
                            <input
                                type="text"
                                className="input-field"
                                value={form.location}
                                onChange={update('location')}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="input-label">Size</label>
                            <select className="input-field" value={form.size} onChange={update('size')}>
                                <option value="">Select</option>
                                <option value="1-10">1-10</option>
                                <option value="11-50">11-50</option>
                                <option value="51-200">51-200</option>
                                <option value="201-500">201-500</option>
                                <option value="501+">501+</option>
                            </select>
                        </div>
                        <div>
                            <label className="input-label">Founded</label>
                            <input
                                type="number"
                                className="input-field"
                                value={form.founded}
                                onChange={update('founded')}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="input-label">Website</label>
                        <input
                            type="url"
                            className="input-field"
                            value={form.website}
                            onChange={update('website')}
                        />
                    </div>
                    <div>
                        <label className="input-label">Description</label>
                        <textarea
                            className="input-field h-24 resize-none"
                            value={form.description}
                            onChange={update('description')}
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className="btn-primary">
                            {saving ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : editId ? (
                                'Update'
                            ) : (
                                'Create'
                            )}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
