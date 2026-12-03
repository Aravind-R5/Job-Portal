const TOKENS_KEY = 'tokens';
const USER_KEY = 'user';

const safeJsonParse = (value, fallback) => {
    if (!value) return fallback;
    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
};

export const tokenService = {
    getTokens() {
        return safeJsonParse(localStorage.getItem(TOKENS_KEY), {});
    },

    getAccessToken() {
        return this.getTokens().access || null;
    },

    getRefreshToken() {
        return this.getTokens().refresh || null;
    },

    setTokens(tokens) {
        localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
    },

    getUser() {
        return safeJsonParse(localStorage.getItem(USER_KEY), null);
    },

    setUser(user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    },

    setSession(user, tokens) {
        if (user) this.setUser(user);
        if (tokens) this.setTokens(tokens);
    },

    hasSession() {
        const user = this.getUser();
        const tokens = this.getTokens();
        return Boolean(user && (tokens.access || tokens.refresh));
    },

    clearSession() {
        localStorage.removeItem(TOKENS_KEY);
        localStorage.removeItem(USER_KEY);
    },
};

export default tokenService;

