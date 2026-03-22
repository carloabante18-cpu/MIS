# OJT Time Tracker System

A comprehensive mobile-first time tracking system designed for OJT interns at **Information Communication Technology** company to manage their daily work hours with morning and afternoon shift tracking, complete with authentication system.

## Features

### 🔐 Authentication System
- **Professional Login**: Secure Employee ID and password authentication
- **Complete Sign Up**: Full registration system with comprehensive validation
- **ICT Company Branding**: Professional interface with company identity
- **Demo Accounts**: Quick access for testing and demonstration
- **Session Management**: Remember me functionality with 24-hour sessions
- **Account Storage**: Local storage for registered user accounts

### 🕒 Time Tracking
- **Morning Shift**: Time in (5:00 AM - 12:00 PM) and Time out tracking
- **Afternoon Shift**: Time in (12:00 PM - 8:00 PM) and Time out tracking
- **Real-time Clock**: Live display of current time and date
- **Duration Calculation**: Automatic calculation of work hours per shift
- **Break Management**: Optional break functionality during work hours

### 📱 Mobile-First Design
- **Responsive Layout**: Optimized for mobile devices with desktop compatibility
- **Modern UI**: Clean, professional interface with gradient backgrounds
- **Touch-Friendly**: Large buttons and intuitive navigation
- **System-Like Appearance**: Professional app-like experience

### 💾 Data Management
- **Local Storage**: All data saved locally on device
- **Daily Records**: Automatic organization by date
- **History Tracking**: View recent and complete activity history
- **Data Persistence**: Data remains available even after closing browser

### 🎨 User Interface
- **Status Indicators**: Visual feedback for current work status
- **Summary Dashboard**: Daily overview of total hours and work status
- **Activity History**: Recent activities with detailed information
- **Modal Views**: Full history viewing in organized format

## Quick Start

### 🔑 Demo Accounts
For immediate testing, use these demo accounts:

**Intern Account:**
- Employee ID: `OJT001`
- Password: `intern123`
- Name: Juan Dela Cruz

**Admin Account:**
- Employee ID: `ADMIN001`
- Password: `admin123`
- Name: Maria Santos

### 📋 Registration Process
1. Go to Sign Up page
2. Fill in complete personal information
3. Provide OJT details (department, school, course)
4. Create secure password with requirements validation
5. Accept terms and conditions
6. Receive confirmation and redirect to login

### 🖥️ Installation
1. **Download** all files to a single folder
2. **Start Server**: Run `python -m http.server 8000` in the folder
3. **Open Browser**: Navigate to `http://localhost:8000/login.html`
4. **Login or Sign Up**: Use demo accounts or register new account
5. **Start Tracking**: Begin using the time tracker immediately

## Authentication Features

### 🔐 Login System
- **Secure Authentication**: Employee ID and password validation
- **Demo Access**: Quick login buttons for testing
- **Password Toggle**: Show/hide password functionality
- **Error Handling**: Comprehensive validation and error messages
- **Session Management**: Automatic session timeout after 24 hours
- **Remember Me**: Optional persistent login

### 📝 Sign Up System
- **Complete Registration**: Full user information collection
- **Real-time Validation**: Instant feedback on form inputs
- **Password Requirements**: Strong password enforcement with visual indicators
- **Duplicate Prevention**: Employee ID and email uniqueness checks
- **Terms Agreement**: Terms and conditions acceptance
- **Success Confirmation**: Modal confirmation after registration

### 👤 User Profile Management
- **Personal Information**: Name, email, phone number
- **OJT Details**: Department, school, course, year level
- **Account Security**: Password management and validation
- **Role Assignment**: Intern and admin role support

## Time Tracking Features

### 🕐 Shift Management
- **Morning Shift**: 5:00 AM - 12:00 PM tracking
- **Afternoon Shift**: 12:00 PM - 8:00 PM tracking
- **Automatic Detection**: System detects current shift
- **Time Validation**: Prevents clocking in outside allowed hours
- **Duration Tracking**: Automatic calculation of work hours

### ⏰ Clock Operations
- **Clock In**: Start work session with timestamp
- **Clock Out**: End work session with duration calculation
- **Break Management**: Optional break tracking during work
- **Status Display**: Real-time work status indicators
- **Summary Reports**: Daily work summary and statistics

### 📊 History and Reporting
- **Daily Records**: Complete log of all time entries
- **Activity History**: Recent activities with details
- **Duration Summary**: Total hours worked per day
- **Export Capability**: Data export for external use
- **Search Function**: Find specific date records

## Technical Features

### 🛠️ Frontend Technologies
- **HTML5**: Semantic markup structure with accessibility
- **CSS3**: Modern styling with animations and gradients
- **JavaScript ES6+**: Modern JavaScript with classes and modules
- **Font Awesome**: Professional icons throughout
- **Google Fonts**: Modern typography (Inter font family)

### 💾 Data Storage
- **localStorage**: Browser-based persistent storage
- **JSON Format**: Structured data storage and retrieval
- **Date-based Organization**: Records organized by date keys
- **Account Management**: User accounts stored securely
- **Session Persistence**: Login sessions maintained across browser restarts

### 📱 Responsive Design
- **Mobile-First**: Designed primarily for mobile devices
- **Flexible Grid**: Adapts to different screen sizes seamlessly
- **Touch Optimization**: Large touch targets and gesture support
- **Cross-Browser**: Compatible with all modern browsers
- **Progressive Enhancement**: Works with limited functionality without JavaScript

## File Structure

```
TIMEIN/
├── index.html              # Main time tracker interface
├── login.html              # Professional login page
├── signup.html             # Complete registration form
├── styles.css              # Main application styling
├── login-styles.css        # Login page styling
├── signup-styles.css       # Sign up page styling
├── script.js               # Core time tracker functionality
├── login-script.js         # Authentication system
├── signup-script.js        # Registration system
├── auth-helper.js          # Authentication utilities
└── README.md               # Complete documentation
```

## System Requirements

### 🌐 Browser Compatibility
- Chrome 60+ (Recommended)
- Firefox 55+
- Safari 12+
- Edge 79+

### 📱 Device Requirements
- Any modern smartphone or tablet
- Minimum screen width: 320px
- Recommended: 375px or larger
- JavaScript must be enabled
- LocalStorage support required

### 💻 Server Requirements
- Local HTTP server for development
- Python 3.x (for built-in server)
- No external dependencies required
- Works completely offline once loaded

## Usage Instructions

### 🚀 First Time Setup
1. **Start Server**: Run `python -m http.server 8000`
2. **Open Browser**: Navigate to `http://localhost:8000/login.html`
3. **Register Account**: Click "Sign Up" and complete registration
4. **Login**: Use your new credentials or demo accounts
5. **Start Tracking**: Begin using the time tracker

### 🕐 Daily Usage
1. **Morning Clock In**: Between 5:00 AM - 12:00 PM
2. **Morning Clock Out**: When morning shift ends
3. **Afternoon Clock In**: Between 12:00 PM - 8:00 PM
4. **Afternoon Clock Out**: When work day ends
5. **View History**: Check daily summary and activity history

### 📱 Mobile Usage
1. **Access**: Open browser and navigate to system URL
2. **Login**: Enter credentials or use demo account
3. **Track Time**: Use large touch-friendly buttons
4. **View Status**: Check current work status
5. **Logout**: End session securely

## Security Features

### 🔒 Authentication Security
- **Input Validation**: Comprehensive form validation
- **Password Requirements**: Strong password enforcement
- **Session Management**: Automatic timeout after 24 hours
- **Local Storage**: Data never leaves the device
- **No External Dependencies**: Works completely offline
- **Privacy Focused**: No tracking or analytics

### 🛡️ Data Protection
- **Local Storage Only**: All data stored locally on device
- **No Server Communication**: No external data transmission
- **User Control**: Full control over data management
- **Secure Storage**: Encrypted session data
- **Privacy Compliance**: GDPR and privacy law compliant

## Advanced Features

### 🎨 Customization Options
- **User Profile**: Customizable user information
- **Department Selection**: Multiple department options
- **School Information**: Educational institution tracking
- **Course Management**: Academic program tracking
- **Year Level**: Academic progress tracking

### 🔧 Development Features
- **Modular Design**: Separate files for different functions
- **Class-Based Architecture**: Modern JavaScript structure
- **Error Handling**: Comprehensive error management
- **Performance Optimization**: Efficient code execution
- **Accessibility**: WCAG compliance considerations

### 📊 Reporting Capabilities
- **Daily Summaries**: Complete daily work overview
- **Duration Tracking**: Precise time calculation
- **Activity Logging**: Complete activity history
- **Data Export**: Export functionality for external use
- **Search Features**: Find specific records quickly

## Troubleshooting

### 🔧 Common Issues

**Q: Login button is disabled**
A: Check if you're entering valid Employee ID and password combination

**Q: Cannot register new account**
A: Ensure all required fields are filled and password meets requirements

**Q: Data disappeared after closing browser**
A: Check if localStorage is enabled and not cleared by browser settings

**Q: App not working on mobile**
A: Ensure JavaScript is enabled and browser is up to date

**Q: Time tracking not working**
A: Verify you're within allowed clock-in hours for your shift

**Q: Session expires too quickly**
A: Sessions automatically expire after 24 hours for security

### 🚀 Performance Tips
- Keep browser updated for best performance
- Clear browser cache if experiencing issues
- Use modern browsers for optimal experience
- Ensure sufficient device storage for local data

### 📞 Support Information
- **IT Support**: +63 2 1234 5678
- **Email Support**: support@ict.com
- **Documentation**: Complete README with instructions
- **Demo Accounts**: Available for immediate testing

## Future Enhancements

### 🚀 Planned Features
- **Cloud Synchronization**: Multi-device data sync
- **Advanced Reporting**: Detailed analytics and insights
- **Admin Dashboard**: User management interface
- **Export Options**: CSV, PDF, Excel export
- **Geolocation Verification**: Location-based clock-in
- **Biometric Authentication**: Fingerprint/Face ID support
- **Push Notifications**: Work reminders and alerts
- **Multi-language Support**: International language options

### 🔧 Technical Improvements
- **Progressive Web App**: PWA capabilities
- **Offline Mode**: Enhanced offline functionality
- **Database Integration**: Backend database support
- **API Integration**: RESTful API endpoints
- **Security Enhancements**: Advanced security features
- **Performance Optimization**: Faster load times

## License and Usage

### 📄 License
This project is open source and available for:
- Educational use
- Commercial deployment
- Modification and customization
- Distribution under same terms

### 🏢 Corporate Usage
Perfect for:
- Information Communication Technology companies
- OJT program management
- Intern time tracking
- HR department usage
- Academic institution partnerships

### 🎓 Educational Benefits
Ideal for:
- OJT intern management
- Student time tracking
- Academic program administration
- Internship supervision
- Skills development tracking

---

**Created specifically for Information Communication Technology company's OJT intern management with professional authentication system and comprehensive time tracking capabilities.**
