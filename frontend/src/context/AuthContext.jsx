import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = authService.getStoredUser();
        if (savedUser) {
            setUser(savedUser);
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const { user: userData } = await authService.login(username, password);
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
            const { user: userData } = await authService.register(data);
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
        authService.logout();
        setUser(null);
        toast.success('Logged out successfully.');
    };

    const updateUser = (userData) => {
        authService.updateStoredUser(userData);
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
