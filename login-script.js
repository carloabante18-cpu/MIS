// Login System for ICT Time Tracker
class LoginSystem {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        
        // Demo accounts for testing
        this.demoAccounts = {
            intern: {
                employeeUsername: 'intern',
                password: 'intern123',
                name: 'Juan Dela Cruz',
                role: 'intern',
                department: 'IT Development'
            },
            admin: {
                employeeUsername: 'admin',
                password: 'admin123',
                name: 'Maria Santos',
                role: 'admin',
                department: 'IT Administration'
            }
        };
        
        this.initializeLogin();
    }
    
    initializeLogin() {
        this.setupEventListeners();
        this.checkExistingSession();
        this.setupPasswordToggle();
        this.setupDemoButtons();
    }
    
    // Setup event listeners
    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        const loginBtn = document.getElementById('loginBtn');
        
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        if (loginBtn) {
            loginBtn.addEventListener('click', (e) => {
                if (loginBtn.disabled) return;
                this.handleLogin(e);
            });
        }
        
        // Forgot password link
        const forgotPassword = document.querySelector('.forgot-password');
        if (forgotPassword) {
            forgotPassword.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleForgotPassword();
            });
        }
        
        // Remember me functionality
        const rememberMe = document.getElementById('rememberMe');
        if (rememberMe) {
            rememberMe.addEventListener('change', () => {
                this.handleRememberMe();
            });
        }
    }
    
    // Handle login submission
    async handleLogin(e) {
        e.preventDefault();
        
        const employeeUsername = document.getElementById('employeeUsername').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        // Clear previous errors
        this.clearErrors();
        
        // Validate input
        if (!this.validateInput(employeeUsername, password)) {
            return;
        }
        
        // Show loading state
        this.setLoadingState(true);
        
        // Simulate authentication delay
        await this.simulateNetworkDelay();
        
        // Authenticate user
        const user = this.authenticateUser(employeeUsername, password);
        
        if (user) {
            // Successful login
            this.handleSuccessfulLogin(user, rememberMe);
        } else {
            // Failed login
            this.handleFailedLogin();
        }
        
        // Reset loading state
        this.setLoadingState(false);
    }
    
    // Validate input fields
    validateInput(employeeUsername, password) {
        let isValid = true;
        
        if (!employeeUsername) {
            this.showFieldError('employeeUsername', 'Username is required');
            isValid = false;
        } else if (employeeUsername.length < 3) {
            this.showFieldError('employeeUsername', 'Username must be at least 3 characters');
            isValid = false;
        }
        
        if (!password) {
            this.showFieldError('password', 'Password is required');
            isValid = false;
        } else if (password.length < 6) {
            this.showFieldError('password', 'Password must be at least 6 characters');
            isValid = false;
        }
        
        return isValid;
    }
    
    // Show field error
    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}Error`);
        
        field.classList.add('error');
        errorElement.textContent = message;
        errorElement.classList.add('show');
        
        // Add shake animation
        field.parentElement.classList.add('error-shake');
        setTimeout(() => {
            field.parentElement.classList.remove('error-shake');
        }, 500);
    }
    
    // Clear all errors
    clearErrors() {
        document.querySelectorAll('.input-container input').forEach(input => {
            input.classList.remove('error');
        });
        
        document.querySelectorAll('.error-message').forEach(error => {
            error.classList.remove('show');
            error.textContent = '';
        });
    }
    
    // Authenticate user
    authenticateUser(employeeUsername, password) {
        // Check demo accounts first
        for (const [role, account] of Object.entries(this.demoAccounts)) {
            if (account.employeeUsername === employeeUsername && account.password === password) {
                return { ...account, loginTime: new Date().toISOString() };
            }
        }
        
        // Check stored accounts (registered users)
        const storedAccounts = this.getStoredAccounts();
        const storedUser = storedAccounts.find(account => 
            account.employeeUsername === employeeUsername && account.password === password
        );
        
        if (storedUser) {
            return { 
                ...storedUser, 
                loginTime: new Date().toISOString(),
                name: storedUser.name,
                role: storedUser.role || 'intern',
                department: storedUser.department || 'General'
            };
        }
        
        return null;
    }
    
    // Get stored accounts
    getStoredAccounts() {
        const stored = localStorage.getItem('ictAccounts');
        return stored ? JSON.parse(stored) : [];
    }
    
    // Handle successful login
    handleSuccessfulLogin(user, rememberMe) {
        this.currentUser = user;
        this.isAuthenticated = true;
        
        // Store session
        this.createSession(user, rememberMe);
        
        // Show success notification
        this.showNotification('Login successful! Redirecting...', 'success');
        
        // Add success animation
        document.querySelector('.login-card').classList.add('success-animation');
        
        // Redirect to main app after delay
        setTimeout(() => {
            this.redirectToMainApp();
        }, 1500);
    }
    
    // Handle failed login
    handleFailedLogin() {
        this.showNotification('Invalid Employee ID or password', 'error');
        
        // Add error animation to form
        document.querySelector('.login-card').classList.add('error-shake');
        setTimeout(() => {
            document.querySelector('.login-card').classList.remove('error-shake');
        }, 500);
        
        // Clear password field
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
    }
    
    // Create session
    createSession(user, rememberMe) {
        const session = {
            user: user,
            isAuthenticated: true,
            loginTime: new Date().toISOString(),
            rememberMe: rememberMe
        };
        
        // Store session
        if (rememberMe) {
            localStorage.setItem('ictSession', JSON.stringify(session));
        } else {
            sessionStorage.setItem('ictSession', JSON.stringify(session));
        }
    }
    
    // Check existing session
    checkExistingSession() {
        // Check localStorage first (remember me sessions)
        let session = localStorage.getItem('ictSession');
        
        // Check sessionStorage if not found
        if (!session) {
            session = sessionStorage.getItem('ictSession');
        }
        
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                
                // Check if session is still valid (24 hours)
                const loginTime = new Date(sessionData.loginTime);
                const now = new Date();
                const hoursSinceLogin = (now - loginTime) / (1000 * 60 * 60);
                
                if (hoursSinceLogin < 24 && sessionData.isAuthenticated) {
                    // Session is still valid
                    this.currentUser = sessionData.user;
                    this.isAuthenticated = true;
                    this.redirectToMainApp();
                    return;
                } else {
                    // Session expired
                    this.clearSession();
                    this.showNotification('Session expired. Please login again.', 'info');
                }
            } catch (error) {
                console.error('Invalid session data:', error);
                this.clearSession();
            }
        }
    }
    
    // Clear session
    clearSession() {
        localStorage.removeItem('ictSession');
        sessionStorage.removeItem('ictSession');
        this.currentUser = null;
        this.isAuthenticated = false;
    }
    
    // Redirect to main app
    redirectToMainApp() {
        // Pass user data to main app
        const userData = encodeURIComponent(JSON.stringify(this.currentUser));
        window.location.href = `index.html?user=${userData}`;
    }
    
    // Set loading state
    setLoadingState(loading) {
        const loginBtn = document.getElementById('loginBtn');
        const btnText = loginBtn.querySelector('.btn-text');
        const btnLoader = loginBtn.querySelector('.btn-loader');
        
        if (loading) {
            loginBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoader.style.display = 'flex';
        } else {
            loginBtn.disabled = false;
            btnText.style.display = 'block';
            btnLoader.style.display = 'none';
        }
    }
    
    // Setup password toggle
    setupPasswordToggle() {
        const togglePassword = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('password');
        
        if (togglePassword && passwordInput) {
            togglePassword.addEventListener('click', () => {
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
                
                // Update icon
                const icon = togglePassword.querySelector('i');
                icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
            });
        }
    }
    
    // Setup demo buttons
    setupDemoButtons() {
        const demoButtons = document.querySelectorAll('.demo-btn');
        
        demoButtons.forEach(button => {
            button.addEventListener('click', () => {
                const role = button.dataset.role;
                this.fillDemoCredentials(role);
            });
        });
    }
    
    // Fill demo credentials
    fillDemoCredentials(role) {
        const account = this.demoAccounts[role];
        
        if (account) {
            // Fill form with demo credentials
            document.getElementById('employeeUsername').value = account.employeeUsername;
            document.getElementById('password').value = account.password;
            
            // Clear any errors
            this.clearErrors();
            
            // Show notification
            this.showNotification(`Demo credentials filled for ${role} account`, 'info');
            
            // Add highlight animation
            const employeeUsernameField = document.getElementById('employeeUsername');
            const passwordField = document.getElementById('password');
            
            employeeUsernameField.classList.add('success-animation');
            passwordField.classList.add('success-animation');
            
            setTimeout(() => {
                employeeUsernameField.classList.remove('success-animation');
                passwordField.classList.remove('success-animation');
            }, 500);
        }
    }
    
    // Handle forgot password
    handleForgotPassword() {
        this.showNotification('Please contact IT Support for password assistance', 'info');
        
        // In a real application, this would open a password reset flow
        setTimeout(() => {
            const email = prompt('Enter your email address for password reset instructions:');
            if (email) {
                this.showNotification(`Password reset instructions sent to ${email}`, 'success');
            }
        }, 1000);
    }
    
    // Handle remember me
    handleRememberMe() {
        const rememberMe = document.getElementById('rememberMe').checked;
        
        if (rememberMe) {
            this.showNotification('You will stay logged in for 24 hours', 'info');
        }
    }
    
    // Show notification
    showNotification(message, type = 'info') {
        const container = document.getElementById('notificationContainer');
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        // Add icon based on type
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle',
            warning: 'fas fa-exclamation-triangle'
        };
        
        notification.innerHTML = `
            <i class="${icons[type]}"></i>
            <span>${message}</span>
        `;
        
        // Add to container
        container.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease-out reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Simulate network delay
    simulateNetworkDelay() {
        return new Promise(resolve => {
            setTimeout(resolve, 1000 + Math.random() * 1000);
        });
    }
    
    // Logout function (can be called from main app)
    logout() {
        this.clearSession();
        this.showNotification('You have been logged out', 'info');
        
        // Redirect to login page
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
    
    // Get current user (can be called from main app)
    getCurrentUser() {
        return this.currentUser;
    }
    
    // Check if authenticated (can be called from main app)
    isLoggedIn() {
        return this.isAuthenticated;
    }
}

// Initialize login system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const loginSystem = new LoginSystem();
    
    // Make login system globally available
    window.loginSystem = loginSystem;
    
    console.log('ICT Login System initialized successfully!');
});

// Handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Enter key on login form
    if (e.key === 'Enter' && !e.shiftKey) {
        const activeElement = document.activeElement;
        if (activeElement && (activeElement.id === 'employeeId' || activeElement.id === 'password')) {
            e.preventDefault();
            document.getElementById('loginForm').dispatchEvent(new Event('submit'));
        }
    }
    
    // Escape key to clear errors
    if (e.key === 'Escape') {
        if (window.loginSystem) {
            window.loginSystem.clearErrors();
        }
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.loginSystem) {
        // Check session when page becomes visible
        window.loginSystem.checkExistingSession();
    }
});

// Prevent form resubmission on page refresh
window.addEventListener('beforeunload', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.reset();
    }
});
