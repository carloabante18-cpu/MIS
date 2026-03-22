// Sign Up System for ICT Time Tracker
class SignUpSystem {
    constructor() {
        this.formData = {};
        this.isSubmitting = false;
        
        this.initializeSignUp();
    }
    
    initializeSignUp() {
        this.setupEventListeners();
        this.setupPasswordValidation();
        this.setupFormValidation();
    }
    
    // Setup event listeners
    setupEventListeners() {
        const signupForm = document.getElementById('signupForm');
        const signupBtn = document.getElementById('signupBtn');
        
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignUp(e));
        }
        
        if (signupBtn) {
            signupBtn.addEventListener('click', (e) => {
                if (signupBtn.disabled) return;
                this.handleSignUp(e);
            });
        }
        
        // Password toggle buttons
        this.setupPasswordToggles();
        
        // Terms and conditions links
        this.setupTermsLinks();
        
        // Redirect button in success modal
        const redirectBtn = document.getElementById('redirectBtn');
        if (redirectBtn) {
            redirectBtn.addEventListener('click', () => this.redirectToLogin());
        }
        
        // Real-time validation
        this.setupRealTimeValidation();
    }
    
    // Setup password toggle functionality
    setupPasswordToggles() {
        const togglePassword = document.getElementById('togglePassword');
        const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        
        if (togglePassword && passwordInput) {
            togglePassword.addEventListener('click', () => {
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
                const icon = togglePassword.querySelector('i');
                icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
            });
        }
        
        if (toggleConfirmPassword && confirmPasswordInput) {
            toggleConfirmPassword.addEventListener('click', () => {
                const type = confirmPasswordInput.type === 'password' ? 'text' : 'password';
                confirmPasswordInput.type = type;
                const icon = toggleConfirmPassword.querySelector('i');
                icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
            });
        }
    }
    
    // Setup password validation
    setupPasswordValidation() {
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => {
                // Simple password validation - just check length
                const password = passwordInput.value;
                const isValid = password.length >= 6;
                
                // You can add visual feedback here if needed
                if (isValid) {
                    passwordInput.style.borderColor = '#10b981';
                } else {
                    passwordInput.style.borderColor = '#e5e7eb';
                }
            });
        }
    }
    
    // Setup real-time validation
    setupRealTimeValidation() {
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => {
                // Clear error on input
                this.clearFieldError(input);
            });
        });
    }
    
    // Validate individual field
    validateField(field) {
        const fieldName = field.name;
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        switch (fieldName) {
            case 'fullName':
                if (!value) {
                    errorMessage = 'Full name is required';
                    isValid = false;
                } else if (value.length < 2) {
                    errorMessage = 'Name must be at least 2 characters';
                    isValid = false;
                }
                break;
                
            case 'employeeUsername':
                if (!value) {
                    errorMessage = 'Username is required';
                    isValid = false;
                } else if (value.length < 3) {
                    errorMessage = 'Username must be at least 3 characters';
                    isValid = false;
                } else if (this.checkUsernameExists(value)) {
                    errorMessage = 'Username already exists';
                    isValid = false;
                }
                break;
                
            case 'department':
                if (!value) {
                    errorMessage = 'Department is required';
                    isValid = false;
                }
                break;
                
            case 'password':
                if (!value) {
                    errorMessage = 'Password is required';
                    isValid = false;
                } else if (value.length < 6) {
                    errorMessage = 'Password must be at least 6 characters';
                    isValid = false;
                }
                break;
                
            case 'confirmPassword':
                const password = document.getElementById('password').value;
                if (!value) {
                    errorMessage = 'Please confirm your password';
                    isValid = false;
                } else if (value !== password) {
                    errorMessage = 'Passwords do not match';
                    isValid = false;
                }
                break;
        }
        
        if (!isValid) {
            this.showFieldError(field.id, errorMessage);
        }
        
        return isValid;
    }
    
    // Check if username already exists
    checkUsernameExists(username) {
        const storedAccounts = this.getStoredAccounts();
        return storedAccounts.some(account => account.employeeUsername === username);
    }
    
    // Get stored accounts
    getStoredAccounts() {
        const stored = localStorage.getItem('ictAccounts');
        return stored ? JSON.parse(stored) : [];
    }
    
    // Show field error
    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}Error`);
        
        if (field) {
            field.classList.add('error');
        }
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
        
        // Add shake animation
        if (field && field.parentElement) {
            field.parentElement.classList.add('error-shake');
            setTimeout(() => {
                field.parentElement.classList.remove('error-shake');
            }, 500);
        }
    }
    
    // Clear field error
    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = document.getElementById(`${field.id}Error`);
        if (errorElement) {
            errorElement.classList.remove('show');
            errorElement.textContent = '';
        }
    }
    
    // Clear all errors
    clearAllErrors() {
        document.querySelectorAll('.input-container input, .input-container select').forEach(input => {
            input.classList.remove('error');
        });
        
        document.querySelectorAll('.error-message').forEach(error => {
            error.classList.remove('show');
            error.textContent = '';
        });
    }
    
    // Setup form validation
    setupFormValidation() {
        // Add custom validation methods
        const forms = document.querySelectorAll('form');
        Array.from(forms).forEach(form => {
            form.addEventListener('submit', event => {
                if (!form.checkValidity()) {
                    event.preventDefault();
                    event.stopPropagation();
                }
                form.classList.add('was-validated');
            }, false);
        });
    }
    
    // Handle sign up submission
    async handleSignUp(e) {
        e.preventDefault();
        
        if (this.isSubmitting) return;
        
        // Clear previous errors
        this.clearAllErrors();
        
        // Validate all fields
        const requiredFields = ['fullName', 'employeeUsername', 'department', 'password', 'confirmPassword'];
        
        let isValid = true;
        for (const fieldName of requiredFields) {
            const field = document.getElementById(fieldName);
            if (field && !this.validateField(field)) {
                isValid = false;
            }
        }
        
        // Validate terms checkbox
        const termsCheckbox = document.getElementById('terms');
        if (!termsCheckbox.checked) {
            this.showFieldError('terms', 'You must agree to the terms and conditions');
            isValid = false;
        }
        
        if (!isValid) {
            this.showNotification('Please fix the errors below', 'error');
            return;
        }
        
        // Show loading state
        this.setLoadingState(true);
        
        // Collect form data
        this.formData = this.collectFormData();
        
        // Simulate registration delay
        await this.simulateNetworkDelay();
        
        // Register user
        const success = this.registerUser(this.formData);
        
        if (success) {
            this.handleSuccessfulRegistration();
        } else {
            this.handleFailedRegistration();
        }
        
        // Reset loading state
        this.setLoadingState(false);
    }
    
    // Collect form data
    collectFormData() {
        return {
            fullName: document.getElementById('fullName').value.trim(),
            employeeUsername: document.getElementById('employeeUsername').value.trim(),
            department: document.getElementById('department').value,
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value,
            role: 'intern',
            registrationDate: new Date().toISOString(),
            status: 'active'
        };
    }
    
    // Register user
    registerUser(userData) {
        try {
            // Get existing accounts
            const accounts = this.getStoredAccounts();
            
            // Check if username already exists
            if (accounts.some(account => account.employeeUsername === userData.employeeUsername)) {
                this.showFieldError('employeeUsername', 'Username already exists');
                return false;
            }
            
            // Create user account
            const userAccount = {
                employeeUsername: userData.employeeUsername,
                password: userData.password, // In production, this should be hashed
                name: userData.fullName,
                department: userData.department,
                role: userData.role,
                registrationDate: userData.registrationDate,
                status: userData.status
            };
            
            // Save account
            accounts.push(userAccount);
            localStorage.setItem('ictAccounts', JSON.stringify(accounts));
            
            return true;
        } catch (error) {
            console.error('Registration error:', error);
            return false;
        }
    }
    
    // Handle successful registration
    handleSuccessfulRegistration() {
        // Show success modal
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.add('active');
        }
        
        // Show notification
        this.showNotification('Registration successful! Please sign in.', 'success');
        
        // Add success animation
        document.querySelector('.signup-card').classList.add('success-animation');
        
        // Reset form after delay
        setTimeout(() => {
            document.getElementById('signupForm').reset();
            this.clearAllErrors();
            this.validatePasswordRequirements(); // Reset password requirements
        }, 2000);
    }
    
    // Handle failed registration
    handleFailedRegistration() {
        this.showNotification('Registration failed. Please try again.', 'error');
        
        // Add error animation
        document.querySelector('.signup-card').classList.add('error-shake');
        setTimeout(() => {
            document.querySelector('.signup-card').classList.remove('error-shake');
        }, 500);
    }
    
    // Set loading state
    setLoadingState(loading) {
        const signupBtn = document.getElementById('signupBtn');
        const btnText = signupBtn.querySelector('.btn-text');
        const btnLoader = signupBtn.querySelector('.btn-loader');
        
        if (loading) {
            this.isSubmitting = true;
            signupBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoader.style.display = 'flex';
        } else {
            this.isSubmitting = false;
            signupBtn.disabled = false;
            btnText.style.display = 'block';
            btnLoader.style.display = 'none';
        }
    }
    
    // Setup terms links
    setupTermsLinks() {
        const termsLinks = document.querySelectorAll('.terms-link');
        termsLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.showTermsModal(e.target.textContent.includes('Terms') ? 'terms' : 'privacy');
            });
        });
    }
    
    // Show terms modal
    showTermsModal(type) {
        const title = type === 'terms' ? 'Terms and Conditions' : 'Privacy Policy';
        const content = type === 'terms' ? 
            `ICT Time Tracker Terms and Conditions
            
1. Account Usage
- Your account is for personal use only
- You must provide accurate information
- You are responsible for maintaining account security

2. Time Tracking
- All time entries must be accurate
- Manual time entry may be audited
- False time reporting is prohibited

3. Data Privacy
- Your data will be protected according to privacy laws
- We may use aggregated data for improvement
- Your personal information will not be sold

4. System Usage
- Use the system responsibly
- Do not attempt to bypass security measures
- Report any issues immediately` :
            `ICT Time Tracker Privacy Policy
            
1. Information Collection
- We collect only necessary information for account management
- Personal data is stored securely
- We do not collect unnecessary personal information

2. Data Usage
- Your data is used only for time tracking purposes
- Aggregated data may be used for system improvements
- No personal data is shared with third parties

3. Data Security
- We implement appropriate security measures
- Data is encrypted during transmission
- Regular security audits are conducted

4. Your Rights
- You can access your personal data
- You can request data deletion
- You can update your information anytime`;
        
        alert(`${title}\n\n${content}`);
    }
    
    // Redirect to login
    redirectToLogin() {
        window.location.href = 'login.html';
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
            setTimeout(resolve, 1500 + Math.random() * 1000);
        });
    }
    
    // Get current user (for compatibility with other systems)
    getCurrentUser() {
        return null; // No user logged in during signup
    }
    
    // Check if authenticated (for compatibility with other systems)
    isLoggedIn() {
        return false; // Not authenticated during signup
    }
}

// Initialize sign up system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const signUpSystem = new SignUpSystem();
    
    // Make sign up system globally available
    window.signUpSystem = signUpSystem;
    
    console.log('ICT Sign Up System initialized successfully!');
});

// Handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Enter key on sign up form
    if (e.key === 'Enter' && !e.shiftKey) {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName !== 'BUTTON') {
            const form = document.getElementById('signupForm');
            if (form && form.checkValidity()) {
                e.preventDefault();
                form.dispatchEvent(new Event('submit'));
            }
        }
    }
    
    // Escape key to clear errors
    if (e.key === 'Escape') {
        if (window.signUpSystem) {
            window.signUpSystem.clearAllErrors();
        }
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.signUpSystem) {
        // Refresh validation when page becomes visible
        window.signUpSystem.validatePasswordRequirements();
    }
});

// Prevent form resubmission on page refresh
window.addEventListener('beforeunload', () => {
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.reset();
    }
});
