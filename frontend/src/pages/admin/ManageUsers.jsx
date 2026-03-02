import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { HiUserGroup, HiPencil, HiTrash } from 'react-icons/hi2';

const roleColors = {
    admin: 'badge-danger',
    recruiter: 'badge-primary',
    candidate: 'badge-success',
};

export default function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    const fetchUsers = async () => {
        try {
            const params = filter ? { role: filter } : {};
            const res = await api.get('/auth/users/', { params });
            setUsers(res.data.results || res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, [filter]);

    const toggleActive = async (user) => {
        try {
            await api.patch(`/auth/users/${user.id}/`, { is_active: !user.is_active });
            toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}`);
            fetchUsers();
        } catch {
            toast.error('Failed to update user');
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Delete this user permanently?')) return;
        try {
            await api.delete(`/auth/users/${id}/`);
            toast.success('User deleted');
            fetchUsers();
        } catch {
            toast.error('Failed to delete user');
        }
    };

    return (
        <div className="page-container">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h1 className="text-3xl font-extrabold">
                    Manage <span className="gradient-text">Users</span>
                </h1>
                <div className="flex gap-2">
                    {['', 'candidate', 'recruiter', 'admin'].map((role) => (
                        <button
                            key={role}
                            onClick={() => setFilter(role)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === role
                                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                                : 'bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200 dark:border-surface-700 hover:border-primary-300'
                                }`}
                        >
                            {role ? role.charAt(0).toUpperCase() + role.slice(1) : 'All'}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <TableSkeleton rows={6} cols={5} />
            ) : users.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiUserGroup className="w-12 h-12 text-surface-300 mx-auto mb-4" />
                    <p className="text-lg font-semibold">No users found</p>
                </div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-surface-50 dark:bg-surface-800/50">
                                <tr>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">User</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Email</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Role</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Status</th>
                                    <th className="px-6 py-3 text-left font-semibold text-surface-500">Joined</th>
                                    <th className="px-6 py-3 text-right font-semibold text-surface-500">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                                {users.map((u) => (
                                    <tr key={u.id} className="hover:bg-surface-50 dark:hover:bg-surface-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center flex-shrink-0">
                                                    <span className="text-white text-xs font-bold">
                                                        {(u.first_name?.[0] || u.username[0]).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-semibold">{u.first_name} {u.last_name}</p>
                                                    <p className="text-xs text-surface-400">@{u.username}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-surface-500">{u.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={roleColors[u.role] || 'badge-primary'}>{u.role.charAt(0).toUpperCase() + u.role.slice(1)}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button onClick={() => toggleActive(u)} className={`badge cursor-pointer ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                                                {u.is_active ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-surface-400 text-xs">
                                            {new Date(u.date_joined).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => deleteUser(u.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                                                <HiTrash className="w-4 h-4 text-red-500" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
