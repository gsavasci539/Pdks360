# PROJECT ANALYSIS

## Folder Structure

```
c:\PDKS\mobile/
├── app/                          # Expo Router screens
│   ├── (auth)/                  # Authentication screens
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/                  # Tab screens
│   │   ├── _layout.tsx
│   │   ├── index.tsx            # Anasayfa
│   │   ├── attendance.tsx       # Devam
│   │   ├── employees.tsx        # Çalışan
│   │   ├── leave.tsx            # İzin
│   │   ├── profile.tsx         # Profil
│   │   └── other.tsx            # Diğer
│   ├── attendance/              # Attendance sub-screens
│   │   └── qr-scan.tsx
│   ├── employees/               # Employees sub-screens
│   │   └── [id].tsx
│   ├── leave/                   # Leave sub-screens
│   │   └── [id].tsx
│   ├── reports/                 # Reports sub-screens
│   │   └── [type].tsx
│   ├── _layout.tsx              # Root layout
│   ├── admin.tsx
│   ├── audit-logs.tsx
│   ├── cafeteria.tsx
│   ├── company-settings.tsx
│   ├── departments.tsx
│   ├── device-management.tsx
│   ├── entry-exit.tsx
│   ├── facility-access-control.tsx
│   ├── facility-management.tsx
│   ├── facility-usage-reports.tsx
│   ├── health-safety.tsx
│   ├── integrations.tsx
│   ├── kiosk.tsx
│   ├── leave-approval.tsx
│   ├── meal-menu.tsx
│   ├── meeting-rooms.tsx
│   ├── notifications.tsx
│   ├── official-holidays.tsx
│   ├── overtime.tsx
│   ├── payment.tsx
│   ├── performance.tsx
│   ├── projects.tsx
│   ├── rfid-cards.tsx
│   ├── salary.tsx
│   ├── shifts.tsx
│   ├── tasks.tsx
│   ├── timesheet.tsx
│   ├── training.tsx
│   └── visitors.tsx
├── src/                         # Source code
│   ├── components/
│   │   └── ui/                  # UI components
│   │       ├── Avatar.tsx
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Chip.tsx
│   │       ├── Input.tsx
│   │       ├── QuickAction.tsx
│   │       ├── StatCard.tsx
│   │       ├── ThemeProvider.tsx
│   │       └── index.ts
│   ├── hooks/
│   │   └── useBiometricAuth.ts
│   ├── services/
│   │   ├── api.ts               # API client
│   │   ├── offlineSync.ts       # Offline sync
│   │   └── pushNotifications.ts # Push notifications
│   ├── store/
│   │   ├── authStore.ts         # Auth state (Zustand)
│   │   └── themeStore.ts        # Theme state (Zustand)
│   ├── types/
│   │   ├── css.d.ts
│   │   ├── expo-image-picker.d.ts
│   │   └── index.ts
│   └── utils/
│       └── helpers.ts           # Utility functions
├── android/                     # Android native code
├── .env                         # Environment variables
├── app.json                     # Expo configuration
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
└── tailwind.config.js           # Tailwind CSS config
```

## Screen List

### Authentication Screens (4)
1. `/(auth)/login` - Login screen with email/password
2. `/(auth)/register` - Registration screen
3. `/(auth)/forgot-password` - Password recovery
4. `/(auth)/_layout` - Auth layout wrapper

### Tab Screens (6)
1. `/(tabs)/index` - Dashboard/Anasayfa
2. `/(tabs)/attendance` - Attendance tracking/Devam
3. `/(tabs)/employees` - Employee management/Çalışan
4. `/(tabs)/leave` - Leave management/İzin
5. `/(tabs)/profile` - User profile/Profil
6. `/(tabs)/other` - Other features/Diğer

### Admin/Management Screens (30+)
1. `admin` - Admin dashboard
2. `audit-logs` - Audit logs
3. `cafeteria` - Cafeteria management
4. `company-settings` - Company settings
5. `departments` - Department management
6. `device-management` - Device management
7. `entry-exit` - QR entry/exit
8. `facility-access-control` - Facility access control
9. `facility-management` - Facility management
10. `facility-usage-reports` - Facility usage reports
11. `health-safety` - Health & safety
12. `integrations` - System integrations
13. `kiosk` - Kiosk mode
14. `leave-approval` - Leave approval
15. `meal-menu` - Meal menu management
16. `meeting-rooms` - Meeting room booking
17. `notifications` - Notifications
18. `official-holidays` - Official holidays
19. `overtime` - Overtime management
20. `payment` - Payment management
21. `performance` - Performance reviews
22. `projects` - Project management
23. `rfid-cards` - RFID card management
24. `salary` - Salary management
25. `shifts` - Shift management
26. `tasks` - Task management
27. `timesheet` - Timesheet management
28. `training` - Training management
29. `visitors` - Visitor management

### Sub-Screens (3)
1. `attendance/qr-scan` - QR code scanning for attendance
2. `employees/[id]` - Employee detail
3. `leave/[id]` - Leave request detail
4. `reports/[type]` - Report generation

**Total: 45+ screens**

## Navigation Graph

```
RootLayout (_layout.tsx)
├── Auth Stack (/(auth))
│   ├── login → (tabs) on success
│   ├── register → (tabs) on success
│   └── forgot-password
└── Tabs Stack (/(tabs))
    ├── index (Dashboard)
    ├── attendance → attendance/qr-scan
    ├── employees → employees/[id]
    ├── leave → leave/[id]
    ├── profile
    └── other → All admin screens
```

**Navigation Flow:**
1. App starts → Check auth token
2. If token exists → Navigate to `/(tabs)`
3. If no token → Navigate to `/(auth)/login`
4. Login success → Navigate to `/(tabs)`
5. Tab navigation → 6 main tabs
6. Deep navigation → Sub-screens (QR scan, employee details, etc.)

## API Endpoints

### Authentication API
- `POST /login` - User login
- `POST /register` - User registration
- `POST /forgot-password` - Password recovery
- `POST /reset-password` - Password reset
- `POST /refresh-token` - Token refresh

### Profile API
- `GET /employee/profile` - Get user profile
- `PUT /employee/profile` - Update profile
- `PUT /employee/change-password` - Change password
- `POST /employee/profile-image` - Upload profile image

### Dashboard API
- `GET /employees` - Get employees (for stats)
- `GET /attendance` - Get attendance (for stats)

### Employees API
- `GET /employees` - Get all employees
- `GET /employees/:id` - Get employee by ID
- `POST /employees` - Create employee
- `PUT /employees/:id` - Update employee
- `DELETE /employees/:id` - Delete employee

### Departments API
- `GET /departments` - Get all departments
- `GET /departments/:id` - Get department by ID
- `POST /departments` - Create department
- `PUT /departments/:id` - Update department
- `DELETE /departments/:id` - Delete department

### Attendance API
- `GET /attendance?filter=today|week|month|year` - Get attendance records
- `POST /attendance/check-in` - Check in with location
- `POST /attendance/check-out` - Check out with location
- `GET /attendance/:id` - Get attendance by ID

### Leave Requests API
- `GET /leave-requests` - Get all leave requests
- `GET /leave-requests/:id` - Get leave request by ID
- `POST /leave-requests` - Create leave request
- `PUT /leave-requests/:id` - Update leave request
- `DELETE /leave-requests/:id` - Delete leave request
- `PUT /leave-requests/:id/approve` - Approve leave request
- `PUT /leave-requests/:id/reject` - Reject leave request

### Leave Types API
- `GET /leave-types` - Get all leave types
- `GET /leave-types/:id` - Get leave type by ID
- `POST /leave-types` - Create leave type
- `PUT /leave-types/:id` - Update leave type
- `DELETE /leave-types/:id` - Delete leave type

### Shifts API
- `GET /shifts` - Get all shifts
- `GET /shifts/:id` - Get shift by ID
- `POST /shifts` - Create shift
- `PUT /shifts/:id` - Update shift
- `DELETE /shifts/:id` - Delete shift

### Reports API
- `GET /reports/attendance` - Get attendance report
- `GET /reports/leave` - Get leave report
- `GET /reports/overtime` - Get overtime report
- `GET /reports/:reportType/export` - Export to Excel
- `GET /reports/:reportType/pdf` - Export to PDF

### Notifications API
- `GET /notifications` - Get all notifications
- `PUT /notifications/:id/read` - Mark as read
- `PUT /notifications/read-all` - Mark all as read

### RFID Cards API
- `GET /rfidcards` - Get all RFID cards
- `POST /rfidcards` - Create RFID card
- `PUT /rfidcards/:cardId` - Update RFID card
- `DELETE /rfidcards/:cardId` - Delete RFID card
- `PUT /rfidcards/:cardId/assign` - Assign to employee
- `PUT /rfidcards/:cardId/unassign` - Unassign from employee

### Generic API
- `GET /url` - Generic GET request
- `POST /url` - Generic POST request
- `PUT /url` - Generic PUT request
- `DELETE /url` - Generic DELETE request

**Base URL:** `https://pdks.bytebridge.com.tr/api`

## Authentication Flow

```
1. App Start
   ↓
2. Check Auth Token (SecureStore: 'authToken')
   ↓
3. If Token Exists
   → Load User Data (SecureStore: 'userData')
   → Navigate to /(tabs)
   ↓
4. If No Token
   → Navigate to /(auth)/login
   ↓
5. Login Process
   → User enters email/password
   → POST /login
   → Receive token and user data
   → Store token (SecureStore: 'authToken')
   → Store user data (SecureStore: 'userData')
   → Navigate to /(tabs)
   ↓
6. Biometric Login (Optional)
   → Check biometric availability
   → Authenticate with biometrics
   → Auto-fill credentials
   → Login process
   ↓
7. Token Refresh (Automatic)
   → 401 error on API call
   → Try refresh token
   → If success: Update token, retry request
   → If fail: Clear tokens, redirect to login
   ↓
8. Logout
   → Clear token (SecureStore)
   → Clear user data (SecureStore)
   → Navigate to /(auth)/login
```

**Secure Storage Keys:**
- `authToken` - JWT access token
- `refreshToken` - JWT refresh token
- `userData` - User profile data (JSON string)
- `rememberedEmail` - Remembered email for biometric login
- `biometricEnabled` - Biometric login enabled flag
- `themeMode` - Theme preference (light/dark/auto)

## Components

### UI Components (src/components/ui/)
1. **Avatar** - User avatar with initials
2. **Button** - Custom button with icon support
3. **Card** - Card container with shadow variants
4. **Chip** - Small label/tag component
5. **Input** - Text input with icon
6. **QuickAction** - Quick action button
7. **StatCard** - Statistics display card
8. **ThemeProvider** - Theme context provider

### Component Usage by Screen

**Common Components:**
- Card - Used in almost all screens
- Button - Used in all screens with actions
- MaterialIcons - Used throughout for icons
- ScrollView - Used in most screens for scrollable content
- TouchableOpacity - Used for interactive elements

**Screen-Specific Components:**
- Avatar - Profile screen
- Chip - Attendance, leave screens
- Input - Login, register, form screens
- StatCard - Dashboard screen
- QuickAction - Dashboard screen

## Forms

### Login Form (login.tsx)
- **Fields:**
  - Email (TextInput)
  - Password (TextInput, secureTextEntry)
  - Remember me (TouchableOpacity)
- **Validation:**
  - Email required
  - Password required
- **Actions:**
  - Login button
  - Biometric login button
  - Forgot password link
  - Register link

### Register Form (register.tsx)
- **Fields:**
  - Name
  - Email
  - Password
  - Confirm Password
- **Validation:**
  - All fields required
  - Password match

### Attendance Form (attendance.tsx)
- **Fields:**
  - Location (auto-detected)
- **Actions:**
  - Check-in button
  - Check-out button
  - QR scan button

### Leave Request Form (leave.tsx)
- **Fields:**
  - Leave type (horizontal scroll selection)
  - Start date
  - End date
  - Reason
- **Validation:**
  - All fields required

## Buttons

### Button Types Found:
1. **TouchableOpacity** - Most common interactive element
2. **Button Component** - Custom UI component
3. **Pressable** - Not found in code

### Button Functions by Screen:

**Login Screen:**
- Login button → `handleLogin()`
- Biometric login → `handleBiometricLogin()`
- Forgot password → Navigate to forgot-password
- Register → Navigate to register

**Attendance Screen:**
- Check-in → `handleCheckIn()`
- Check-out → `handleCheckOut()`
- QR Scan → Navigate to attendance/qr-scan

**Profile Screen:**
- Change avatar → `handlePickImage()`
- Enable biometric → `handleBiometricAuth()`
- Menu items → Various navigation actions

**Admin Screens:**
- Create buttons → Various create functions
- Edit buttons → Various edit functions
- Delete buttons → Various delete functions

## Context

### ThemeProvider Context
- **Location:** `src/components/ui/ThemeProvider.tsx`
- **Provides:**
  - `colors` - Theme colors (light/dark)
  - `spacing` - Spacing tokens
  - `borderRadius` - Border radius tokens
  - `shadows` - Shadow tokens
  - `toggleTheme()` - Toggle theme function
  - `setThemeMode()` - Set theme mode function
- **Used in:** Almost all screens

### No Other Contexts Found
- Only ThemeProvider uses React Context
- State management uses Zustand stores

## Services

### API Service (src/services/api.ts)
- **Axios Instance:** Configured with baseURL, timeout, headers
- **Interceptors:**
  - Request: Adds auth token to headers
  - Response: Handles 401 errors, token refresh
- **API Modules:**
  - loginAPI
  - profileAPI
  - dashboardAPI
  - employeesAPI
  - departmentsAPI
  - attendanceAPI
  - leaveRequestsAPI
  - leaveTypesAPI
  - shiftsAPI
  - reportsAPI
  - notificationsAPI
  - rfidCardsAPI
  - api (generic)

### Offline Sync Service (src/services/offlineSync.ts)
- **Purpose:** Sync offline data when connection restored
- **Storage:** AsyncStorage
- **Key:** `syncQueue`

### Push Notifications Service (src/services/pushNotifications.ts)
- **Purpose:** Handle push notifications
- **Uses:** expo-notifications

## Storage

### SecureStore Usage
- **Files:**
  - `src/store/authStore.ts` - Auth tokens, user data
  - `src/store/themeStore.ts` - Theme preferences
  - `src/services/api.ts` - Token management
  - `app/(tabs)/profile.tsx` - Biometric settings
  - `app/(tabs)/attendance.tsx` - Attendance data
  - `app/(auth)/login.tsx` - Remembered email

### AsyncStorage Usage
- **Files:**
  - `src/services/offlineSync.ts` - Sync queue
- **Key:** `syncQueue`

### Storage Keys Summary
**SecureStore:**
- `authToken` - JWT token
- `refreshToken` - Refresh token
- `userData` - User data (JSON)
- `rememberedEmail` - Remembered email
- `biometricEnabled` - Biometric flag
- `themeMode` - Theme preference

**AsyncStorage:**
- `syncQueue` - Offline sync queue

## Native Features

### Camera (expo-camera)
- **Screens:**
  - `app/attendance/qr-scan.tsx` - QR code scanning
  - `app/entry-exit.tsx` - QR entry/exit
- **Permissions:** Camera permission required
- **Features:**
  - Front/back camera toggle
  - QR code scanning
  - Barcode detection

### Location (expo-location)
- **Screens:**
  - `app/attendance/qr-scan.tsx` - Location for attendance
  - `app/entry-exit.tsx` - Location for entry/exit
  - `app/(tabs)/attendance.tsx` - Location for check-in/out
- **Permissions:** Location permission required
- **Features:**
  - Current position
  - High accuracy
  - Foreground permission

### Biometric Authentication (expo-local-authentication)
- **Hook:** `src/hooks/useBiometricAuth.ts`
- **Screens:**
  - `app/(auth)/login.tsx` - Biometric login
  - `app/(tabs)/profile.tsx` - Enable biometric
- **Features:**
  - Face ID
  - Fingerprint
  - Iris detection
  - Hardware availability check

### Image Picker (expo-image-picker)
- **Screens:**
  - `app/(tabs)/profile.tsx` - Profile image upload
- **Features:**
  - Pick from gallery
  - Take photo
  - Image upload to server

### Notifications (expo-notifications)
- **Service:** `src/services/pushNotifications.ts`
- **Features:**
  - Push notification handling
  - Token registration

### File System (expo-file-system)
- **Usage:** File operations (mentioned in package.json)

## Permissions

### Camera Permission
- **Screens:**
  - `app/attendance/qr-scan.tsx`
  - `app/entry-exit.tsx`
- **Request Method:** `Camera.requestCameraPermissionsAsync()`
- **Handling:** Shows permission request UI if denied

### Location Permission
- **Screens:**
  - `app/attendance/qr-scan.tsx`
  - `app/entry-exit.tsx`
  - `app/(tabs)/attendance.tsx`
- **Request Methods:**
  - Android: `PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION)`
  - iOS: `Location.requestForegroundPermissionsAsync()`
- **Handling:** Shows alert if permission denied

### Biometric Permission
- **Screens:**
  - `app/(auth)/login.tsx`
  - `app/(tabs)/profile.tsx`
- **Request Method:** `LocalAuthentication.authenticateAsync()`
- **Handling:** System biometric prompt

## Form Validation

### Login Form Validation
- **Location:** `app/(auth)/login.tsx`
- **Rules:**
  - Email required
  - Password required
- **Error Handling:**
  - Shows error message if fields empty
  - Shows API error message on failure

### Register Form Validation
- **Location:** `app/(auth)/register.tsx`
- **Rules:**
  - All fields required
  - Password match validation
- **Error Handling:** Basic validation

### Leave Request Form Validation
- **Location:** `app/(tabs)/leave.tsx`
- **Rules:**
  - Leave type required
  - Date range required
  - Reason required
- **Error Handling:** Basic validation

**Note:** No advanced validation library (Zod, Yup) found in forms. Validation is basic and inline.

## API Error Management

### Axios Interceptors (src/services/api.ts)
- **Request Interceptor:**
  - Adds auth token to headers
  - Handles token retrieval errors

- **Response Interceptor:**
  - Handles 401 Unauthorized errors
  - Attempts token refresh
  - Clears tokens on refresh failure
  - Redirects to login on auth failure

### Error Handling in Screens
- **Try-Catch Blocks:** Used in all API calls
- **Alert Messages:** Shows user-friendly error messages
- **Loading States:** Shows loading indicators during API calls
- **Mutation Error Handling:** React Query onError callbacks

### Error Message Patterns
```typescript
catch (error: any) {
  Alert.alert(
    'Hata',
    error.response?.data?.message || error.message || 'İşlem başarısız'
  );
}
```

## Risks

### High Risk
1. **No Form Validation Library** - Basic inline validation only
2. **No Error Boundary** - React error boundary not implemented
3. **No Offline Mode** - Limited offline sync functionality
4. **No Unit Tests** - No test files found
5. **Hardcoded API URL** - API base URL in multiple places

### Medium Risk
1. **Token Refresh Logic** - Complex refresh logic may fail silently
2. **Permission Handling** - Basic permission handling, no fallback
3. **No Rate Limiting** - No API rate limiting
4. **No Request Cancellation** - No Axios cancellation
5. **No Request Retry** - Limited retry logic

### Low Risk
1. **Type Safety** - TypeScript used but not strict
2. **State Management** - Zustand is good choice
3. **Navigation** - Expo Router is modern and stable
4. **UI Components** - Custom components are well-structured

## Test Scenarios

### Critical Test Scenarios
1. **Login Flow**
   - Valid credentials
   - Invalid credentials
   - Empty fields
   - Network error
   - Token expiration

2. **Attendance Flow**
   - Check-in with location
   - Check-out with location
   - QR code scanning
   - Location permission denied
   - Camera permission denied

3. **Biometric Authentication**
   - Biometric login success
   - Biometric login failure
   - Biometric not available
   - Biometric enable/disable

4. **Navigation**
   - Tab navigation
   - Deep navigation
   - Back navigation
   - Auth redirect

5. **API Errors**
   - 401 Unauthorized
   - 403 Forbidden
   - 404 Not Found
   - 500 Server Error
   - Network timeout

### Important Test Scenarios
6. **Profile Management**
   - Profile update
   - Password change
   - Profile image upload
   - Biometric settings

7. **Leave Management**
   - Leave request creation
   - Leave approval/rejection
   - Leave history

8. **Employee Management**
   - Employee list
   - Employee details
   - Employee creation/update/delete

9. **Theme Switching**
   - Light mode
   - Dark mode
   - Auto mode

10. **Offline Behavior**
    - Network disconnection
    - Data sync on reconnection

### Missing Test Coverage
- No unit tests found
- No integration tests found
- No E2E tests (Detox mentioned but not implemented)
- No API mocking for tests
- No test data fixtures

## Test Gaps

### Critical Gaps
1. **No Automated Tests** - Zero test coverage
2. **No E2E Tests** - Detox mentioned but no tests
3. **No API Mocking** - No mock server for testing
4. **No Test Data** - No test fixtures or seed data

### Recommended Test Strategy
1. **Unit Tests** - Test components, hooks, services
2. **Integration Tests** - Test API integration
3. **E2E Tests** - Test critical user flows
4. **Visual Regression** - Test UI consistency
5. **Performance Tests** - Test app performance

### Recommended Test Tools
1. **Jest** - Unit testing (already in package.json)
2. **React Native Testing Library** - Component testing (already in package.json)
3. **Detox** - E2E testing (already in package.json)
4. **MSW** - API mocking
5. **React Native Reanimated** - Animation testing

## Summary

**Project Type:** React Native Expo HR Management App
**Architecture:** Expo Router + Zustand + React Query
**Screens:** 45+ screens
**API Endpoints:** 50+ endpoints
**Components:** 8 custom UI components
**State Management:** Zustand (2 stores)
**Navigation:** Expo Router (Stack + Tabs)
**API Client:** Axios with interceptors
**Storage:** SecureStore + AsyncStorage
**Native Features:** Camera, Location, Biometric, Image Picker, Notifications
**Test Coverage:** 0% (no tests found)
**Risk Level:** Medium (good architecture but no tests)

**Strengths:**
- Modern tech stack
- Well-organized folder structure
- Type safety with TypeScript
- Good state management
- Proper error handling
- Secure storage usage

**Weaknesses:**
- No automated tests
- Basic form validation
- Limited offline support
- No error boundaries
- Hardcoded configuration

**Recommendations:**
1. Add comprehensive test suite
2. Implement form validation library
3. Add error boundaries
4. Improve offline support
5. Add request cancellation
6. Implement rate limiting
7. Add API mocking for tests
8. Create test data fixtures
