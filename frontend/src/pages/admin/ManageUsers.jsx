import { useState, useEffect } from 'react';
import { authService } from '../../services';
import toast from 'react-hot-toast';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { HiUserGroup, HiTrash } from 'react-icons/hi2';

const roleColors = {
    admin: 'badge-danger',
    recruiter: 'badge-warning',
    candidate: 'badge-primary',
};

export default function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    const fetchUsers = async () => {
        try {
            const params = filter ? { role: filter } : {};
            const data = await authService.getUsers(params);
            setUsers(data.results || data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [filter]);

    const toggleActive = async (user) => {
        try {
            await authService.updateUserStatus(user.id, !user.is_active);
            toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}`);
            fetchUsers();
        } catch {
            toast.error('Failed to update user');
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Delete this user permanently?')) return;
        try {
            await authService.deleteUser(id);
            toast.success('User deleted');
            fetchUsers();
        } catch {
            toast.error('Failed to delete user');
        }
    };

    return (
        <div className="page-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary-600 font-semibold mb-1.5">
                        Admin Console
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-surface-900">
                        Manage <span className="text-primary-600">Users</span>
                    </h1>
                </div>

                <div className="flex flex-wrap gap-2">
                    {['', 'candidate', 'recruiter', 'admin'].map((role) => (
                        <button
                            key={role}
                            onClick={() => setFilter(role)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                                filter === role
                                    ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                                    : 'bg-white text-surface-700 border-slate-200 hover:border-primary-300'
                            }`}
                        >
                            {role || 'All'}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <TableSkeleton rows={6} cols={5} />
            ) : users.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <HiUserGroup className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                    <p className="font-display text-lg font-semibold text-surface-900">No users found</p>
                </div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-surface-600">
                                <tr>
                                    <th className="px-6 py-3.5 text-left">User</th>
                                    <th className="px-6 py-3.5 text-left">Email</th>
                                    <th className="px-6 py-3.5 text-left">Role</th>
                                    <th className="px-6 py-3.5 text-left">Status</th>
                                    <th className="px-6 py-3.5 text-left">Joined</th>
                                    <th className="px-6 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => (
                                    <tr key={u.id} className="hover:bg-blue-50/40 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
                                                    <span className="font-display text-primary-600 text-xs font-bold">
                                                        {(u.first_name?.[0] || u.username[0]).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-surface-900">
                                                        {u.first_name} {u.last_name}
                                                    </p>
                                                    <p className="font-mono text-[11px] text-surface-500">@{u.username}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-surface-700">{u.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={roleColors[u.role] || 'badge-primary'}>{u.role}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => toggleActive(u)}
                                                className={`cursor-pointer ${u.is_active ? 'badge-success' : 'badge-danger'}`}
                                            >
                                                {u.is_active ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-[11px] text-surface-500">
                                            {new Date(u.date_joined).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => deleteUser(u.id)}
                                                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                                            >
                                                <HiTrash className="w-4 h-4" />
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
