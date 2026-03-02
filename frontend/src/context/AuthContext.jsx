import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        const savedTokens = localStorage.getItem('tokens');
        if (savedUser && savedTokens) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const res = await api.post('/auth/login/', { username, password });
            const { user: userData, tokens } = res.data;
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('tokens', JSON.stringify(tokens));
            setUser(userData);
            toast.success(`Welcome back, ${userData.first_name || userData.username}!`);
            return userData;
        } catch (error) {
            const msg = error.response?.data?.error || 'Login failed. Please try again.';
            toast.error(msg);
            throw error;
        }
    };

    const register = async (data) => {
        try {
            const res = await api.post('/auth/register/', data);
            const { user: userData, tokens } = res.data;
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('tokens', JSON.stringify(tokens));
            setUser(userData);
            toast.success('Account created successfully!');
            return userData;
        } catch (error) {
            const errors = error.response?.data;
            if (errors) {
                const firstError = Object.values(errors).flat()[0];
                toast.error(typeof firstError === 'string' ? firstError : 'Registration failed.');
            } else {
                toast.error('Registration failed. Please try again.');
            }
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('tokens');
        setUser(null);
        toast.success('Logged out successfully.');
    };

    const updateUser = (userData) => {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isRecruiter: user?.role === 'recruiter',
        isCandidate: user?.role === 'candidate',
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
