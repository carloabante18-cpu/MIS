// Authentication Helper Functions
class AuthHelper {
    static isLoggedIn() {
        const session = sessionStorage.getItem('ictSession') || localStorage.getItem('ictSession');
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                return sessionData.isAuthenticated && sessionData.user;
            } catch (error) {
                return false;
            }
        }
        return false;
    }
    
    static getCurrentUser() {
        const session = sessionStorage.getItem('ictSession') || localStorage.getItem('ictSession');
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                return sessionData.user;
            } catch (error) {
                return null;
            }
        }
        return null;
    }
    
    static logout() {
        localStorage.removeItem('ictSession');
        sessionStorage.removeItem('ictSession');
        window.location.href = 'login.html';
    }
    
    static protectRoute() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }
}

// Export for use in other files
window.AuthHelper = AuthHelper;
