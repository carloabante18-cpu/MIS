// Time Tracker System for OJT Interns
class TimeTracker {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        
        this.currentTimeState = {
            isClockedIn: false,
            isOnBreak: false,
            currentSession: null,
            todayRecords: []
        };
        
        this.historyFilter = {
            showManualOnly: false
        };
        
        this.initializeApp();
    }
    
    initializeApp() {
        this.checkAuthentication();
        this.initializeDarkMode();
        this.loadStoredData();
        this.setupEventListeners();
        this.startClock();
        this.updateUI();
        this.setupUserPreferences();
    }
    
    // Check authentication status
    checkAuthentication() {
        // Check URL parameters for user data from login
        const urlParams = new URLSearchParams(window.location.search);
        const userParam = urlParams.get('user');
        
        if (userParam) {
            try {
                this.currentUser = JSON.parse(decodeURIComponent(userParam));
                this.isAuthenticated = true;
                
                // Welcome message using username
                const displayName = this.currentUser.employeeUsername 
                    ? this.currentUser.employeeUsername.charAt(0).toUpperCase() + this.currentUser.employeeUsername.slice(1)
                    : this.currentUser.name;
                    
                this.showNotification(`Welcome, ${displayName}!`, 'success');
                return;
            } catch (error) {
                console.error('Invalid user data in URL:', error);
            }
        }
        
        // Check session storage
        const session = sessionStorage.getItem('ictSession') || localStorage.getItem('ictSession');
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                if (sessionData.isAuthenticated) {
                    this.currentUser = sessionData.user;
                    this.isAuthenticated = true;
                    return;
                }
            } catch (error) {
                console.error('Invalid session data:', error);
            }
        }
        
        // If no authentication found, redirect to login
        if (!this.isAuthenticated) {
            window.location.href = 'login.html';
        }
    }
    
    // Load data from localStorage
    loadStoredData() {
        if (this.currentUser) {
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) {
                this.currentUser = JSON.parse(storedUser);
            }
        }
        
        const storedState = localStorage.getItem('timeState');
        if (storedState) {
            this.currentTimeState = JSON.parse(storedState);
        }
        
        const today = this.getTodayKey();
        const storedRecords = localStorage.getItem(`records_${today}`);
        if (storedRecords) {
            this.currentTimeState.todayRecords = JSON.parse(storedRecords);
        }
    }
    
    // Save data to localStorage
    saveData() {
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        localStorage.setItem('timeState', JSON.stringify(this.currentTimeState));
        
        const today = this.getTodayKey();
        localStorage.setItem(`records_${today}`, JSON.stringify(this.currentTimeState.todayRecords));
    }
    
    // Setup event listeners
    setupEventListeners() {
        // Clock in/out buttons
        document.getElementById('clockInBtn').addEventListener('click', () => this.clockIn());
        document.getElementById('clockOutBtn').addEventListener('click', () => this.clockOut());
        document.getElementById('breakBtn').addEventListener('click', () => this.toggleBreak());
        
        // Manual entry button
        document.getElementById('manualEntryBtn').addEventListener('click', () => this.showManualEntryModal());
        
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => this.handleNavigation(e));
        });
        
        // History modal
        document.getElementById('viewAllBtn').addEventListener('click', () => this.showHistoryModal());
        document.getElementById('closeModal').addEventListener('click', () => this.hideHistoryModal());
        
        // Filter buttons
        document.getElementById('filterManualBtn').addEventListener('click', () => this.toggleHistoryFilter());
        document.getElementById('modalFilterManualBtn').addEventListener('click', () => this.toggleHistoryFilter());
        
        // Close modal on outside click
        document.getElementById('historyModal').addEventListener('click', (e) => {
            if (e.target.id === 'historyModal') {
                this.hideHistoryModal();
            }
        });
        
        // Manual entry modal
        this.setupManualEntryModal();
        
        // Logout functionality
        this.setupLogout();
    }
    
    // Setup logout functionality
    setupLogout() {
        // Add logout button to profile navigation
        const profileNav = document.querySelector('.nav-item[data-page="profile"]');
        if (profileNav) {
            profileNav.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLogoutDialog();
            });
        }
        
        // Also add logout to settings
        const settingsNav = document.querySelector('.nav-item[data-page="settings"]');
        if (settingsNav) {
            settingsNav.addEventListener('click', (e) => {
                e.preventDefault();
                this.showSettingsDialog();
            });
        }
    }
    
    // Show logout dialog
    showLogoutDialog() {
        // Update user name in modal
        const logoutUserName = document.getElementById('logoutUserName');
        if (logoutUserName && this.currentUser) {
            logoutUserName.textContent = this.currentUser.name;
        }
        
        // Show modal
        const logoutModal = document.getElementById('logoutModal');
        if (logoutModal) {
            logoutModal.style.display = 'flex';
        }
        
        // Setup modal event listeners
        this.setupLogoutModalListeners();
    }
    
    // Setup logout modal event listeners
    setupLogoutModalListeners() {
        const cancelBtn = document.getElementById('cancelLogout');
        const confirmBtn = document.getElementById('confirmLogout');
        const logoutModal = document.getElementById('logoutModal');
        
        // Cancel button
        if (cancelBtn) {
            cancelBtn.onclick = () => this.hideLogoutModal();
        }
        
        // Confirm button
        if (confirmBtn) {
            confirmBtn.onclick = () => this.handleLogout();
        }
        
        // Close modal on outside click
        if (logoutModal) {
            logoutModal.onclick = (e) => {
                if (e.target === logoutModal) {
                    this.hideLogoutModal();
                }
            };
        }
        
        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                this.hideLogoutModal();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }
    
    // Hide logout modal
    hideLogoutModal() {
        const logoutModal = document.getElementById('logoutModal');
        if (logoutModal) {
            logoutModal.style.display = 'none';
        }
    }
    
    // Handle logout with loading
    async handleLogout() {
        const confirmBtn = document.getElementById('confirmLogout');
        const btnText = confirmBtn.querySelector('.btn-text');
        const btnLoader = confirmBtn.querySelector('.btn-loader');
        
        // Show loading state
        confirmBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoader.style.display = 'flex';
        
        // Simulate logout process
        await this.simulateLogoutDelay();
        
        // Perform actual logout
        this.logout();
    }
    
    // Simulate logout delay
    simulateLogoutDelay() {
        return new Promise(resolve => setTimeout(resolve, 1500));
    }
    
    // Show settings dialog
    showSettingsDialog() {
        // Create settings modal
        const settingsModal = document.createElement('div');
        settingsModal.className = 'modal';
        settingsModal.id = 'settingsModal';
        settingsModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Settings</h2>
                    <button class="close-btn" id="closeSettingsModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="settings-section">
                        <h3><i class="fas fa-user"></i> Profile</h3>
                        <div class="profile-info">
                            <div class="profile-item">
                                <label>Name:</label>
                                <span>${this.currentUser.name}</span>
                            </div>
                            <div class="profile-item">
                                <label>Username:</label>
                                <span>@${this.currentUser.employeeUsername}</span>
                            </div>
                            <div class="profile-item">
                                <label>Role:</label>
                                <span>${this.currentUser.role}</span>
                            </div>
                            <div class="profile-item">
                                <label>Department:</label>
                                <span>${this.currentUser.department}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3><i class="fas fa-moon"></i> Dark Mode</h3>
                        <div class="dark-mode-setting">
                            <p>Enable dark mode for easier viewing in low light</p>
                            <button class="enable-dark-mode-btn" id="enableDarkModeBtn">
                                <i class="fas fa-${this.isDarkMode() ? 'sun' : 'moon'}"></i>
                                <span class="btn-text">${this.isDarkMode() ? 'Disable' : 'Enable'} Dark Mode</span>
                            </button>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3><i class="fas fa-sign-out-alt"></i> Account</h3>
                        <div class="logout-setting">
                            <p>Sign out of your account and return to login</p>
                            <button class="logout-settings-btn" id="logoutSettingsBtn">
                                <i class="fas fa-sign-out-alt"></i>
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to body
        document.body.appendChild(settingsModal);
        
        // Show modal
        settingsModal.style.display = 'flex';
        
        // Setup event listeners
        this.setupSettingsModalListeners(settingsModal);
    }
    
    // Setup settings modal event listeners
    setupSettingsModalListeners(modal) {
        const closeBtn = document.getElementById('closeSettingsModal');
        const enableDarkModeBtn = document.getElementById('enableDarkModeBtn');
        const logoutSettingsBtn = document.getElementById('logoutSettingsBtn');
        
        // Close button
        if (closeBtn) {
            closeBtn.onclick = () => this.hideSettingsModal(modal);
        }
        
        // Dark mode toggle button
        if (enableDarkModeBtn) {
            enableDarkModeBtn.onclick = () => this.toggleDarkModeFromSettings(modal);
        }
        
        // Logout button from settings
        if (logoutSettingsBtn) {
            logoutSettingsBtn.onclick = () => this.logoutFromSettings(modal);
        }
        
        // Close on outside click
        modal.onclick = (e) => {
            if (e.target === modal) {
                this.hideSettingsModal(modal);
            }
        };
        
        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                this.hideSettingsModal(modal);
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }
    
    // Hide settings modal
    hideSettingsModal(modal) {
        if (modal && modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
    }
    
    // Toggle dark mode from settings
    toggleDarkModeFromSettings(modal) {
        const enableDarkModeBtn = document.getElementById('enableDarkModeBtn');
        const btnText = enableDarkModeBtn.querySelector('.btn-text');
        const btnIcon = enableDarkModeBtn.querySelector('i');
        
        // Toggle dark mode
        this.toggleDarkMode();
        
        // Update button
        if (this.isDarkMode()) {
            btnText.textContent = 'Disable Dark Mode';
            btnIcon.className = 'fas fa-sun';
        } else {
            btnText.textContent = 'Enable Dark Mode';
            btnIcon.className = 'fas fa-moon';
        }
    }
    
    // Logout from settings
    logoutFromSettings(modal) {
        // Close settings modal first
        this.hideSettingsModal(modal);
        
        // Show logout confirmation dialog
        this.showLogoutDialog();
    }
    
    // Toggle dark mode
    toggleDarkMode() {
        const isDark = this.isDarkMode();
        
        if (isDark) {
            // Switch to light mode
            document.body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'false');
            this.showNotification('Switched to Light Mode ☀️', 'info');
        } else {
            // Switch to dark mode
            document.body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'true');
            this.showNotification('Switched to Dark Mode 🌙', 'info');
        }
    }
    
    // Check if dark mode is enabled
    isDarkMode() {
        return document.body.classList.contains('dark-mode') || localStorage.getItem('darkMode') === 'true';
    }
    
    // Initialize dark mode
    initializeDarkMode() {
        // Check saved preference or system preference
        const savedDarkMode = localStorage.getItem('darkMode');
        const systemDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedDarkMode === 'true' || (savedDarkMode === null && systemDarkMode)) {
            document.body.classList.add('dark-mode');
        }
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (localStorage.getItem('darkMode') === null) {
                if (e.matches) {
                    document.body.classList.add('dark-mode');
                } else {
                    document.body.classList.remove('dark-mode');
                }
            }
        });
    }
    
    // Logout function
    logout() {
        // Show notification
        this.showNotification(`Logging out ${this.currentUser.name}...`, 'info');
        
        // Clear session
        localStorage.removeItem('ictSession');
        sessionStorage.removeItem('ictSession');
        
        // Redirect to login page after short delay
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
    
    // Clock in functionality
    clockIn() {
        const now = new Date();
        const timeString = this.formatTime(now);
        const shift = this.getCurrentShift(now);
        
        if (this.canClockIn(shift)) {
            const record = {
                id: Date.now(),
                date: now.toISOString(),
                shift: shift,
                timeIn: timeString,
                timeOut: null,
                duration: 0,
                type: 'clock_in'
            };
            
            this.currentTimeState.currentSession = record;
            this.currentTimeState.isClockedIn = true;
            this.currentTimeState.todayRecords.push(record);
            
            // Update UI for specific shift
            if (shift === 'morning') {
                document.getElementById('morningIn').textContent = timeString;
            } else {
                document.getElementById('afternoonIn').textContent = timeString;
            }
            
            this.updateButtonStates();
            this.updateStatus('Clocked In');
            this.showNotification('Successfully clocked in!', 'success');
            this.saveData();
            
            // Add animation
            this.animateButton('clockInBtn');
        } else {
            this.showNotification('Cannot clock in at this time', 'error');
        }
    }
    
    // Clock out functionality
    clockOut() {
        if (!this.currentTimeState.isClockedIn || !this.currentTimeState.currentSession) {
            this.showNotification('No active session found', 'error');
            return;
        }
        
        const now = new Date();
        const timeString = this.formatTime(now);
        const session = this.currentTimeState.currentSession;
        
        // Update session
        session.timeOut = timeString;
        session.duration = this.calculateDuration(session.timeIn, timeString);
        session.type = 'clock_out';
        
        // Update UI for specific shift
        if (session.shift === 'morning') {
            document.getElementById('morningOut').textContent = timeString;
            document.getElementById('morningDuration').textContent = this.formatDuration(session.duration);
        } else {
            document.getElementById('afternoonOut').textContent = timeString;
            document.getElementById('afternoonDuration').textContent = this.formatDuration(session.duration);
        }
        
        // Reset state
        this.currentTimeState.isClockedIn = false;
        this.currentTimeState.currentSession = null;
        
        this.updateButtonStates();
        this.updateStatus('Clocked Out');
        this.updateSummary();
        this.showNotification('Successfully clocked out!', 'success');
        this.saveData();
        
        // Add animation
        this.animateButton('clockOutBtn');
    }
    
    // Toggle break functionality
    toggleBreak() {
        if (!this.currentTimeState.isClockedIn) {
            this.showNotification('Must be clocked in to take a break', 'error');
            return;
        }
        
        this.currentTimeState.isOnBreak = !this.currentTimeState.isOnBreak;
        
        if (this.currentTimeState.isOnBreak) {
            this.updateStatus('On Break');
            this.showNotification('Break started', 'info');
            document.getElementById('breakBtn').innerHTML = '<i class="fas fa-play"></i><span>Resume</span>';
        } else {
            this.updateStatus('Clocked In');
            this.showNotification('Break ended', 'info');
            document.getElementById('breakBtn').innerHTML = '<i class="fas fa-coffee"></i><span>Break</span>';
        }
        
        this.saveData();
    }
    
    // Check if user can clock in
    canClockIn(shift) {
        const now = new Date();
        const hour = now.getHours();
        
        if (shift === 'morning') {
            // Allow clock in from 5:00 AM to 12:00 PM
            return hour >= 5 && hour < 12 && !this.hasMorningSession();
        } else {
            // Allow clock in from 12:00 PM to 8:00 PM
            return hour >= 12 && hour < 20 && !this.hasAfternoonSession();
        }
    }
    
    // Check if morning session exists
    hasMorningSession() {
        return this.currentTimeState.todayRecords.some(record => 
            record.shift === 'morning' && record.timeIn && !record.timeOut
        );
    }
    
    // Check if afternoon session exists
    hasAfternoonSession() {
        return this.currentTimeState.todayRecords.some(record => 
            record.shift === 'afternoon' && record.timeIn && !record.timeOut
        );
    }
    
    // Get current shift based on time
    getCurrentShift(date = new Date()) {
        const hour = date.getHours();
        return hour < 12 ? 'morning' : 'afternoon';
    }
    
    // Update button states
    updateButtonStates() {
        const clockInBtn = document.getElementById('clockInBtn');
        const clockOutBtn = document.getElementById('clockOutBtn');
        const breakBtn = document.getElementById('breakBtn');
        
        if (this.currentTimeState.isClockedIn) {
            clockInBtn.disabled = true;
            clockOutBtn.disabled = false;
            breakBtn.disabled = false;
        } else {
            clockInBtn.disabled = false;
            clockOutBtn.disabled = true;
            breakBtn.disabled = true;
        }
    }
    
    // Update status display
    updateStatus(status) {
        const statusBadge = document.getElementById('statusBadge');
        const statusText = document.getElementById('statusText');
        
        statusText.textContent = status;
        
        if (status === 'Clocked In') {
            statusBadge.classList.add('active');
        } else {
            statusBadge.classList.remove('active');
        }
    }
    
    // Update summary section
    updateSummary() {
        const totalHours = this.calculateTotalHours();
        const status = this.getTodayStatus();
        
        document.getElementById('totalHours').textContent = this.formatDuration(totalHours);
        document.getElementById('todayStatus').textContent = status;
    }
    
    // Calculate total hours for all records
    calculateTotalHours() {
        let totalMinutes = 0;
        let processedRecords = 0;
        let duplicateCount = 0;
        const processedIds = new Set();
        
        // Get all localStorage keys that start with "records_"
        const keys = Object.keys(localStorage).filter(key => key.startsWith('records_'));
        
        console.log('🔍 CALCULATING GRAND TOTAL HOURS');
        console.log('Found record keys:', keys);
        
        // Sum up all records from all dates
        keys.forEach(key => {
            const records = JSON.parse(localStorage.getItem(key));
            console.log(`📅 Processing ${key}:`, records);
            
            records.forEach(record => {
                // Skip duplicate records by ID
                if (processedIds.has(record.id)) {
                    duplicateCount++;
                    console.warn(`⚠️ Duplicate record found: ID ${record.id}, skipping`);
                    return;
                }
                
                processedIds.add(record.id);
                processedRecords++;
                
                // Validate duration is a positive number
                if (record.duration && record.duration > 0 && typeof record.duration === 'number') {
                    totalMinutes += record.duration;
                    console.log(`✅ Added ${record.duration} minutes from ${record.shift} shift on ${record.date.substring(0,10)} (ID: ${record.id})`);
                    console.log(`   Time: ${record.timeIn} - ${record.timeOut} = ${record.duration} minutes`);
                } else {
                    console.warn(`⚠️ Invalid record: ${JSON.stringify(record)}`);
                }
            });
        });
        
        console.log('📊 CALCULATION SUMMARY:');
        console.log(`   Total records processed: ${processedRecords}`);
        console.log(`   Duplicates skipped: ${duplicateCount}`);
        console.log(`   Final grand total minutes: ${totalMinutes}`);
        console.log(`   Final grand total hours: ${(totalMinutes / 60).toFixed(2)}`);
        console.log(`   Formatted: ${this.formatDuration(totalMinutes)}`);
        
        return totalMinutes;
    }
    
    // Test function to verify calculation accuracy
    testTotalHoursCalculation() {
        console.log('🧪 TESTING TOTAL HOURS CALCULATION');
        
        // Save current data
        const currentData = {};
        const keys = Object.keys(localStorage).filter(key => key.startsWith('records_'));
        keys.forEach(key => {
            currentData[key] = localStorage.getItem(key);
        });
        
        // Create test data
        const testDate = new Date().toISOString().split('T')[0];
        const testRecords = [
            {
                id: Date.now() + 1,
                date: new Date().toISOString(),
                shift: 'morning',
                timeIn: '08:00',
                timeOut: '12:00',
                duration: 240, // 4 hours
                type: 'test',
                isManual: true
            },
            {
                id: Date.now() + 2,
                date: new Date().toISOString(),
                shift: 'afternoon',
                timeIn: '13:00',
                timeOut: '17:00',
                duration: 240, // 4 hours
                type: 'test',
                isManual: true
            }
        ];
        
        // Save test data
        localStorage.setItem(`records_${testDate}`, JSON.stringify(testRecords));
        
        // Calculate
        const testTotal = this.calculateTotalHours();
        const expectedTotal = 480; // 8 hours = 480 minutes
        
        // Verify
        const isCorrect = testTotal === expectedTotal;
        console.log(`🧪 Test Result: ${isCorrect ? '✅ PASS' : '❌ FAIL'}`);
        console.log(`   Expected: ${expectedTotal} minutes (${this.formatDuration(expectedTotal)})`);
        console.log(`   Got: ${testTotal} minutes (${this.formatDuration(testTotal)})`);
        
        // Restore original data
        keys.forEach(key => {
            if (currentData[key]) {
                localStorage.setItem(key, currentData[key]);
            } else {
                localStorage.removeItem(key);
            }
        });
        
        return isCorrect;
    }
    
    // Validate all entries for accuracy
    validateAllEntries() {
        console.log('🔍 VALIDATING ALL ENTRIES');
        
        let validEntries = 0;
        let invalidEntries = 0;
        let totalMinutes = 0;
        const issues = [];
        
        const keys = Object.keys(localStorage).filter(key => key.startsWith('records_'));
        
        keys.forEach(key => {
            const records = JSON.parse(localStorage.getItem(key));
            
            records.forEach((record, index) => {
                let isValid = true;
                const recordIssues = [];
                
                // Check required fields
                if (!record.id) {
                    recordIssues.push('Missing ID');
                    isValid = false;
                }
                
                if (!record.timeIn || !record.timeOut) {
                    recordIssues.push('Missing time in/out');
                    isValid = false;
                }
                
                if (!record.shift) {
                    recordIssues.push('Missing shift');
                    isValid = false;
                }
                
                // Validate duration calculation
                if (record.duration && typeof record.duration === 'number') {
                    const calculatedDuration = this.calculateDuration(record.timeIn, record.timeOut);
                    if (calculatedDuration !== record.duration) {
                        recordIssues.push(`Duration mismatch: stored=${record.duration}, calculated=${calculatedDuration}`);
                        isValid = false;
                    }
                    totalMinutes += record.duration;
                } else {
                    recordIssues.push('Invalid duration');
                    isValid = false;
                }
                
                if (isValid) {
                    validEntries++;
                } else {
                    invalidEntries++;
                    issues.push({
                        date: key,
                        index: index,
                        record: record,
                        issues: recordIssues
                    });
                }
            });
        });
        
        console.log('📊 VALIDATION RESULTS:');
        console.log(`   Valid entries: ${validEntries}`);
        console.log(`   Invalid entries: ${invalidEntries}`);
        console.log(`   Total hours: ${this.formatDuration(totalMinutes)}`);
        
        if (issues.length > 0) {
            console.log('⚠️ ISSUES FOUND:');
            issues.forEach(issue => {
                console.log(`   ${issue.date}[${issue.index}]: ${issue.issues.join(', ')}`);
            });
        }
        
        return {
            valid: validEntries,
            invalid: invalidEntries,
            totalMinutes: totalMinutes,
            issues: issues
        };
    }
    
    // Get today's status
    getTodayStatus() {
        if (this.currentTimeState.todayRecords.length === 0) {
            return 'No Activity';
        }
        
        const completedSessions = this.currentTimeState.todayRecords.filter(r => r.timeOut);
        if (completedSessions.length === 0) {
            return 'In Progress';
        }
        
        if (completedSessions.length === 1) {
            return 'Half Day';
        }
        
        return 'Full Day';
    }
    
    // Start clock display
    startClock() {
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);
    }
    
    // Update clock display
    updateClock() {
        const now = new Date();
        const timeString = this.formatTime(now);
        const dateString = this.formatDate(now);
        
        document.getElementById('currentTime').textContent = timeString;
        document.getElementById('currentDate').textContent = dateString;
    }
    
    // Format time
    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
    }
    
    // Format date
    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // Calculate duration between two times
    calculateDuration(timeIn, timeOut) {
        const [inHour, inMinute] = timeIn.split(':').map(Number);
        const [outHour, outMinute] = timeOut.split(':').map(Number);
        
        const inMinutes = inHour * 60 + inMinute;
        const outMinutes = outHour * 60 + outMinute;
        
        return outMinutes - inMinutes;
    }
    
    // Format duration
    formatDuration(minutes) {
        if (minutes <= 0) return '0h 0m';
        
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        
        return `${hours}h ${mins}m`;
    }
    
    // Update entire UI
    updateUI() {
        this.updateClock();
        this.updateButtonStates();
        this.updateSummary();
        this.updateHistory();
        this.loadTodaySessions();
        
        // Update user info
        if (this.currentUser) {
            // Display username as the main name (capitalized)
            const displayName = this.currentUser.employeeUsername 
                ? this.currentUser.employeeUsername.charAt(0).toUpperCase() + this.currentUser.employeeUsername.slice(1)
                : this.currentUser.name;
            
            document.getElementById('userName').textContent = displayName;
            document.getElementById('userId').textContent = `@${this.currentUser.employeeUsername}`;
        }
    }
    
    // Load today's sessions
    loadTodaySessions() {
        const today = this.getTodayKey();
        const records = this.currentTimeState.todayRecords;
        
        // Reset displays
        document.getElementById('morningIn').textContent = '--:--';
        document.getElementById('morningOut').textContent = '--:--';
        document.getElementById('morningDuration').textContent = '0h 0m';
        document.getElementById('afternoonIn').textContent = '--:--';
        document.getElementById('afternoonOut').textContent = '--:--';
        document.getElementById('afternoonDuration').textContent = '0h 0m';
        
        // Load records
        records.forEach(record => {
            if (record.shift === 'morning') {
                document.getElementById('morningIn').textContent = record.timeIn || '--:--';
                document.getElementById('morningOut').textContent = record.timeOut || '--:--';
                if (record.duration > 0) {
                    document.getElementById('morningDuration').textContent = this.formatDuration(record.duration);
                }
            } else if (record.shift === 'afternoon') {
                document.getElementById('afternoonIn').textContent = record.timeIn || '--:--';
                document.getElementById('afternoonOut').textContent = record.timeOut || '--:--';
                if (record.duration > 0) {
                    document.getElementById('afternoonDuration').textContent = this.formatDuration(record.duration);
                }
            }
        });
    }
    
    // Update history display
    updateHistory() {
        const historyList = document.getElementById('historyList');
        const recentRecords = this.getRecentRecords(5);
        
        historyList.innerHTML = '';
        
        if (recentRecords.length === 0) {
            historyList.innerHTML = '<div class="no-history">No recent activity</div>';
            return;
        }
        
        recentRecords.forEach(record => {
            const historyItem = this.createHistoryItem(record);
            historyList.appendChild(historyItem);
        });
    }
    
    // Toggle history filter
    toggleHistoryFilter() {
        this.historyFilter.showManualOnly = !this.historyFilter.showManualOnly;
        
        // Update button states
        const filterBtn = document.getElementById('filterManualBtn');
        const modalFilterBtn = document.getElementById('modalFilterManualBtn');
        const filterText = document.getElementById('filterText');
        const modalFilterText = document.getElementById('modalFilterText');
        
        if (this.historyFilter.showManualOnly) {
            filterBtn.classList.add('active');
            modalFilterBtn.classList.add('active');
            filterText.textContent = 'Show All';
            modalFilterText.textContent = 'Show All';
        } else {
            filterBtn.classList.remove('active');
            modalFilterBtn.classList.remove('active');
            filterText.textContent = 'Show Manual Only';
            modalFilterText.textContent = 'Show Manual Only';
        }
        
        // Update displays
        this.updateHistory();
        this.updateHistoryModal();
    }
    
    // Get recent records
    getRecentRecords(limit = 5) {
        const allRecords = [];
        
        // Get records from last 7 days
        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const key = this.formatDateKey(date);
            const records = localStorage.getItem(`records_${key}`);
            
            if (records) {
                const dayRecords = JSON.parse(records);
                allRecords.push(...dayRecords);
            }
        }
        
        // Apply filter if needed
        let filteredRecords = allRecords;
        if (this.historyFilter.showManualOnly) {
            filteredRecords = allRecords.filter(record => record.isManual);
        }
        
        // Sort by date (newest first) and limit
        return filteredRecords
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
    }
    
    // Create history item element
    createHistoryItem(record) {
        const item = document.createElement('div');
        item.className = 'history-item';
        
        const date = new Date(record.date);
        const dateString = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            weekday: 'short'
        });
        
        const shiftIcon = record.shift === 'morning' ? '☀️' : '🌤️';
        const typeIcon = record.isManual ? '📝' : '🕐';
        const typeLabel = record.isManual ? 'Manual' : 'Auto';
        
        const details = record.timeOut ? 
            `${typeIcon} ${shiftIcon} ${record.timeIn} - ${record.timeOut}` : 
            `${typeIcon} ${shiftIcon} In: ${record.timeIn}`;
        
        item.innerHTML = `
            <div class="history-info">
                <div class="history-date">${dateString}</div>
                <div class="history-details">${details}</div>
                <div class="history-type ${record.isManual ? 'manual-entry' : 'auto-entry'}">
                    <span class="type-badge">${typeLabel}</span>
                    ${record.notes ? `<span class="history-notes">${record.notes}</span>` : ''}
                </div>
            </div>
            <div class="history-actions">
                <div class="history-duration">${this.formatDuration(record.duration)}</div>
                ${record.isManual ? `
                    <button class="delete-btn" onclick="timeTrackerApp.deleteHistoryItem(${record.id}, '${this.formatDateKey(date)}')" title="Delete entry">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </div>
        `;
        
        return item;
    }
    
    // Show history modal
    showHistoryModal() {
        const modal = document.getElementById('historyModal');
        const fullHistoryList = document.getElementById('historyFullList');
        
        // Load all history
        const allRecords = this.getAllRecords();
        
        fullHistoryList.innerHTML = '';
        
        if (allRecords.length === 0) {
            fullHistoryList.innerHTML = '<div class="no-history">No history found</div>';
        } else {
            // Apply filter if needed
            let filteredRecords = allRecords;
            if (this.historyFilter.showManualOnly) {
                filteredRecords = allRecords.filter(record => record.isManual);
            }
            
            // Group by date
            const groupedRecords = this.groupRecordsByDate(filteredRecords);
            
            if (Object.keys(groupedRecords).length === 0) {
                fullHistoryList.innerHTML = '<div class="no-history">No manual entries found</div>';
            } else {
                Object.entries(groupedRecords).forEach(([date, records]) => {
                    const dateSection = document.createElement('div');
                    dateSection.className = 'history-date-section';
                    
                    const dateHeader = document.createElement('h4');
                    dateHeader.textContent = date;
                    dateHeader.style.marginBottom = '0.5rem';
                    dateHeader.style.color = '#374151';
                    dateHeader.style.fontWeight = '600';
                    
                    dateSection.appendChild(dateHeader);
                    
                    records.forEach(record => {
                        dateSection.appendChild(this.createHistoryItem(record));
                    });
                    
                    fullHistoryList.appendChild(dateSection);
                });
            }
        }
        
        modal.classList.add('active');
    }
    
    // Update history modal (for filter changes)
    updateHistoryModal() {
        const modal = document.getElementById('historyModal');
        if (modal.classList.contains('active')) {
            this.showHistoryModal();
        }
    }
    
    // Hide history modal
    hideHistoryModal() {
        const modal = document.getElementById('historyModal');
        modal.classList.remove('active');
    }
    
    // Get all records
    getAllRecords() {
        const allRecords = [];
        
        // Get records from last 30 days
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const key = this.formatDateKey(date);
            const records = localStorage.getItem(`records_${key}`);
            
            if (records) {
                const dayRecords = JSON.parse(records);
                allRecords.push(...dayRecords);
            }
        }
        
        return allRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    // Group records by date
    groupRecordsByDate(records) {
        const grouped = {};
        
        records.forEach(record => {
            const date = new Date(record.date);
            const dateString = date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            if (!grouped[dateString]) {
                grouped[dateString] = [];
            }
            
            grouped[dateString].push(record);
        });
        
        return grouped;
    }
    
    // Handle navigation
    handleNavigation(e) {
        const navItem = e.currentTarget;
        const page = navItem.dataset.page;
        
        // Update active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        navItem.classList.add('active');
        
        // Handle specific page navigation
        if (page === 'history') {
            // Show only manual entries when History is clicked
            this.historyFilter.showManualOnly = true;
            
            // Update filter button states
            const filterBtn = document.getElementById('filterManualBtn');
            const modalFilterBtn = document.getElementById('modalFilterManualBtn');
            const filterText = document.getElementById('filterText');
            const modalFilterText = document.getElementById('modalFilterText');
            
            filterBtn.classList.add('active');
            modalFilterBtn.classList.add('active');
            filterText.textContent = 'Show All';
            modalFilterText.textContent = 'Show All';
            
            // Show history modal with manual entries only
            this.showHistoryModal();
        } else if (page === 'profile') {
            // Show profile modal
            this.showProfileModal();
        } else {
            this.showNotification(`${page.charAt(0).toUpperCase() + page.slice(1)} page coming soon!`, 'info');
        }
    }
    
    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Style notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '0.5rem',
            color: 'white',
            fontWeight: '500',
            zIndex: '10000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease-out',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });
        
        // Set background color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6',
            warning: '#f59e0b'
        };
        notification.style.background = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    // Animate button
    animateButton(buttonId) {
        const button = document.getElementById(buttonId);
        button.classList.add('success-animation');
        setTimeout(() => {
            button.classList.remove('success-animation');
        }, 500);
    }
    
    // Get today's key for storage
    getTodayKey() {
        return this.formatDateKey(new Date());
    }
    
    // Format date key for storage
    formatDateKey(date) {
        return date.toISOString().split('T')[0];
    }
    
    // Setup user preferences
    setupUserPreferences() {
        // Check for saved preferences
        const preferences = localStorage.getItem('userPreferences');
        if (preferences) {
            const prefs = JSON.parse(preferences);
            if (prefs.userName) {
                this.currentUser.name = prefs.userName;
            }
            if (prefs.userId) {
                this.currentUser.id = prefs.userId;
            }
        }
        
        // Set default preferences if none exist
        if (!preferences) {
            const defaultPrefs = {
                userName: this.currentUser.name,
                userId: this.currentUser.id,
                theme: 'light',
                notifications: true
            };
            localStorage.setItem('userPreferences', JSON.stringify(defaultPrefs));
        }
    }
    
    // Export data (for backup)
    exportData() {
        const data = {
            user: this.currentUser,
            state: this.currentTimeState,
            records: {}
        };
        
        // Get all records
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const key = this.formatDateKey(date);
            const records = localStorage.getItem(`records_${key}`);
            
            if (records) {
                data.records[key] = JSON.parse(records);
            }
        }
        
        return data;
    }
    
    // Clear all data (for testing)
    clearAllData() {
        localStorage.clear();
        this.currentTimeState = {
            isClockedIn: false,
            isOnBreak: false,
            currentSession: null,
            todayRecords: []
        };
        this.updateUI();
        this.showNotification('All data cleared', 'info');
    }
    
    // Manual Entry Modal Functions
    setupManualEntryModal() {
        const closeBtn = document.getElementById('closeManualModal');
        const cancelBtn = document.getElementById('cancelManualEntry');
        const form = document.getElementById('manualEntryForm');
        const modal = document.getElementById('manualEntryModal');
        
        // Close modal handlers
        if (closeBtn) {
            closeBtn.onclick = () => this.hideManualEntryModal();
        }
        
        if (cancelBtn) {
            cancelBtn.onclick = () => this.hideManualEntryModal();
        }
        
        // Close modal on outside click
        if (modal) {
            modal.onclick = (e) => {
                if (e.target === modal) {
                    this.hideManualEntryModal();
                }
            };
        }
        
        // Form submission
        if (form) {
            form.onsubmit = (e) => {
                e.preventDefault();
                this.saveManualEntry();
            };
        }
        
        // Add time input formatting
        const timeInInput = document.getElementById('manualTimeIn');
        const timeOutInput = document.getElementById('manualTimeOut');
        
        if (timeInInput) {
            timeInInput.addEventListener('input', (e) => this.formatTimeInput(e));
            timeInInput.addEventListener('blur', (e) => this.validateTimeInput(e));
        }
        
        if (timeOutInput) {
            timeOutInput.addEventListener('input', (e) => this.formatTimeInput(e));
            timeOutInput.addEventListener('blur', (e) => this.validateTimeInput(e));
        }
        
        // Set today's date as default
        const dateInput = document.getElementById('manualDate');
        if (dateInput) {
            dateInput.valueAsDate = new Date();
        }
    }
    
    formatTimeInput(e) {
        let value = e.target.value.replace(/[^\d:]/g, '');
        
        // Auto-add colon when user types 4 digits
        if (value.length === 4 && !value.includes(':')) {
            value = value.slice(0, 2) + ':' + value.slice(2);
        }
        
        // Limit to 5 characters (HH:MM)
        if (value.length > 5) {
            value = value.slice(0, 5);
        }
        
        e.target.value = value;
    }
    
    validateTimeInput(e) {
        const value = e.target.value;
        const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
        
        if (value && !timeRegex.test(value)) {
            e.target.setCustomValidity('Please enter time in HH:MM format (e.g., 08:30)');
        } else {
            e.target.setCustomValidity('');
        }
    }
    
    showManualEntryModal() {
        const modal = document.getElementById('manualEntryModal');
        if (modal) {
            modal.style.display = 'flex';
            // Reset form
            document.getElementById('manualEntryForm').reset();
            // Set today's date
            const dateInput = document.getElementById('manualDate');
            if (dateInput) {
                dateInput.valueAsDate = new Date();
            }
        }
    }
    
    hideManualEntryModal() {
        const modal = document.getElementById('manualEntryModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    saveManualEntry() {
        const date = document.getElementById('manualDate').value;
        const shift = document.getElementById('manualShift').value;
        const timeIn = document.getElementById('manualTimeIn').value;
        const timeOut = document.getElementById('manualTimeOut').value;
        const notes = document.getElementById('manualNotes').value;
        
        // Validation
        if (!date) {
            this.showNotification('Please select a date', 'error');
            return;
        }
        
        if (!timeIn) {
            this.showNotification('Please enter time in', 'error');
            return;
        }
        
        if (!timeOut) {
            this.showNotification('Please enter time out', 'error');
            return;
        }
        
        // Validate time format (HH:MM)
        const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(timeIn)) {
            this.showNotification('Please enter a valid time in format (HH:MM)', 'error');
            return;
        }
        
        if (!timeRegex.test(timeOut)) {
            this.showNotification('Please enter a valid time out format (HH:MM)', 'error');
            return;
        }
        
        // Calculate duration
        const duration = this.calculateDuration(timeIn, timeOut);
        
        if (duration <= 0) {
            this.showNotification('Time out must be after time in', 'error');
            return;
        }
        
        // Create record
        const record = {
            id: Date.now(),
            date: new Date(date + 'T00:00:00').toISOString(),
            shift: shift,
            timeIn: timeIn,
            timeOut: timeOut,
            duration: duration,
            notes: notes,
            type: 'manual_entry',
            isManual: true
        };
        
        // Get the date key for storage
        const dateKey = this.getDateKey(new Date(date));
        
        // Load existing records for that date or create new array
        let dayRecords = [];
        const storedRecords = localStorage.getItem(`records_${dateKey}`);
        if (storedRecords) {
            dayRecords = JSON.parse(storedRecords);
        }
        
        // Check for conflicting entries
        const conflictingEntry = dayRecords.find(r => 
            r.shift === shift && 
            r.date === record.date && 
            !r.isManual
        );
        
        // Check for exact duplicate manual entries
        const exactDuplicate = dayRecords.find(r => 
            r.shift === shift && 
            r.date === record.date && 
            r.timeIn === timeIn && 
            r.timeOut === timeOut &&
            r.isManual
        );
        
        if (conflictingEntry) {
            this.showNotification('There is already an automatic entry for this shift. Please delete it first or choose a different shift.', 'warning');
            return;
        }
        
        if (exactDuplicate) {
            this.showNotification('This exact manual entry already exists. Duplicate entries are not allowed.', 'warning');
            return;
        }
        
        // Add the manual record
        dayRecords.push(record);
        
        // Save to localStorage
        localStorage.setItem(`records_${dateKey}`, JSON.stringify(dayRecords));
        
        // If it's today, update the current state and reload data
        if (dateKey === this.getTodayKey()) {
            console.log('Entry is for today, reloading data...');
            console.log('DateKey:', dateKey);
            console.log('TodayKey:', this.getTodayKey());
            // Force reload from localStorage to ensure consistency
            this.loadStoredData();
            console.log('After reload, today records:', this.currentTimeState.todayRecords);
        }
        
        // Always update UI since we now show grand total
        this.updateUI();
        
        // Update history if visible
        this.updateHistory();
        
        // Show success message
        this.showNotification('Manual time entry saved successfully!', 'success');
        
        // Close modal
        this.hideManualEntryModal();
        
        // Save data
        this.saveData();
    }
    
    getDateKey(date) {
        return date.toISOString().split('T')[0];
    }
    
    // Delete history item
    deleteHistoryItem(recordId, dateKey) {
        // Confirm deletion
        if (!confirm('Are you sure you want to delete this manual entry?')) {
            return;
        }
        
        // Get records for the specific date
        const storedRecords = localStorage.getItem(`records_${dateKey}`);
        if (!storedRecords) {
            this.showNotification('Record not found', 'error');
            return;
        }
        
        let dayRecords = JSON.parse(storedRecords);
        
        // Find and remove the record
        const originalLength = dayRecords.length;
        dayRecords = dayRecords.filter(record => record.id !== recordId);
        
        if (dayRecords.length === originalLength) {
            this.showNotification('Record not found', 'error');
            return;
        }
        
        // Save updated records
        if (dayRecords.length === 0) {
            // Remove the entire key if no records left
            localStorage.removeItem(`records_${dateKey}`);
        } else {
            localStorage.setItem(`records_${dateKey}`, JSON.stringify(dayRecords));
        }
        
        // If it's today, update current state
        if (dateKey === this.getTodayKey()) {
            this.loadStoredData();
        }
        
        // Update UI
        this.updateUI();
        this.updateHistory();
        
        // Update history modal if it's open
        this.updateHistoryModal();
        
        this.showNotification('Manual entry deleted successfully!', 'success');
    }
    
    // Show profile modal
    showProfileModal() {
        // Create profile modal
        const profileModal = document.createElement('div');
        profileModal.className = 'modal';
        profileModal.id = 'profileModal';
        profileModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>User Profile</h2>
                    <button class="close-btn" id="closeProfileModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="profile-section">
                        <div class="profile-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="profile-info">
                            <h3>${this.currentUser.name || 'N/A'}</h3>
                            <p class="profile-username">@${this.currentUser.employeeUsername || 'N/A'}</p>
                        </div>
                    </div>
                    
                    <div class="profile-details">
                        <div class="detail-item">
                            <label>Full Name:</label>
                            <span>${this.currentUser.name || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Username:</label>
                            <span>${this.currentUser.employeeUsername || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Course:</label>
                            <span>${this.currentUser.department || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Role:</label>
                            <span>${this.currentUser.role || 'Student'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Member Since:</label>
                            <span>${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                    </div>
                    
                    <div class="profile-stats">
                        <h4>Activity Summary</h4>
                        <div class="stats-grid">
                            <div class="stat-card">
                                <i class="fas fa-clock"></i>
                                <div class="stat-info">
                                    <span class="stat-value">${this.formatDuration(this.calculateTotalHours())}</span>
                                    <span class="stat-label">Total Hours</span>
                                </div>
                            </div>
                            <div class="stat-card">
                                <i class="fas fa-calendar-check"></i>
                                <div class="stat-info">
                                    <span class="stat-value">${this.getWorkDaysCount()}</span>
                                    <span class="stat-label">Days Worked</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="profile-actions">
                        <button class="action-btn secondary-btn" id="editProfileBtn">
                            <i class="fas fa-edit"></i>
                            <span>Edit Profile</span>
                        </button>
                        <button class="action-btn logout-btn" id="logoutProfileBtn">
                            <i class="fas fa-sign-out-alt"></i>
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to body
        document.body.appendChild(profileModal);
        
        // Show modal
        profileModal.style.display = 'flex';
        
        // Setup event listeners
        this.setupProfileModalListeners(profileModal);
    }
    
    // Setup profile modal event listeners
    setupProfileModalListeners(modal) {
        const closeBtn = document.getElementById('closeProfileModal');
        const editBtn = document.getElementById('editProfileBtn');
        const logoutBtn = document.getElementById('logoutProfileBtn');
        
        // Close button
        if (closeBtn) {
            closeBtn.onclick = () => this.hideProfileModal(modal);
        }
        
        // Edit profile button
        if (editBtn) {
            editBtn.onclick = () => {
                this.showNotification('Edit profile feature coming soon!', 'info');
            };
        }
        
        // Logout button
        if (logoutBtn) {
            logoutBtn.onclick = () => {
                this.hideProfileModal(modal);
                this.showLogoutDialog();
            };
        }
        
        // Close on outside click
        modal.onclick = (e) => {
            if (e.target === modal) {
                this.hideProfileModal(modal);
            }
        };
        
        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                this.hideProfileModal(modal);
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }
    
    // Hide profile modal
    hideProfileModal(modal) {
        if (modal && modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
    }
    
    // Get work days count
    getWorkDaysCount() {
        let workDays = 0;
        const keys = Object.keys(localStorage).filter(key => key.startsWith('records_'));
        
        keys.forEach(key => {
            const records = localStorage.getItem(key);
            if (records) {
                const dayRecords = JSON.parse(records);
                if (dayRecords.length > 0) {
                    workDays++;
                }
            }
        });
        
        return workDays;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new TimeTracker();
    
    // Make app globally available for debugging
    window.timeTrackerApp = app;
    
    // Add some utility functions to window for easy access
    window.clearAppData = () => app.clearAllData();
    window.exportAppData = () => app.exportData();
    window.testTotalHours = () => app.testTotalHoursCalculation();
    window.validateHours = () => app.validateAllEntries();
    
    console.log('Time Tracker App initialized successfully!');
    console.log('🔧 Available test functions:');
    console.log('   testTotalHours() - Test calculation accuracy');
    console.log('   validateHours() - Validate all entries');
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.timeTrackerApp) {
        // Refresh UI when page becomes visible
        window.timeTrackerApp.updateUI();
    }
});

// Handle online/offline status
window.addEventListener('online', () => {
    if (window.timeTrackerApp) {
        window.timeTrackerApp.showNotification('Back online!', 'success');
    }
});

window.addEventListener('offline', () => {
    if (window.timeTrackerApp) {
        window.timeTrackerApp.showNotification('Offline mode', 'warning');
    }
});
