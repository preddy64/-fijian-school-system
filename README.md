# Excellence Academy School Website

A modern, responsive school website built with Angular 19. This website showcases Excellence Academy's academic programs, admissions information, and provides easy contact methods for prospective students and families.

## 🎯 Features

### Public Pages
- **Home**: Hero, highlights, mission and quick links.
- **About**: History, mission, vision, values timeline.
- **Academics**: Curriculum overview and enrichment programs.
- **Admissions**: Application process, requirements, key dates.
- **Contact**: Contact form and campus details.

### Administrative & Educational Tools (Tools Dropdown)
- **Attendance Register**: Daily marking & statistics.
- **Enrollment Application**: Multi-step intake form.
- **Child Assessment**: Multi-domain per-student assessment sheet.
- **Class Assessment**: Class-wide performance matrix.
- **Regions Management**: Create and manage Ministry regions.
- **Schools Management**: Manage schools, type (Govt/Private), student counts.
- **Committees Management**: Private school committee member roster.
- **Teachers Management**: Teacher profiles, automatic govt/grant flags.
- **Grant Calculator**: Computes govt per-student and private teacher grants.
- **Curriculum Management**: Curriculum items per school, grade, subject.
- **Teaching Schedule**: Week/day planning referencing curriculum items.
- **Lesson Plans**: Detailed lesson plans linked to schedule entries.
- **Assessment Designer**: Build custom assessment templates (domains & criteria).
- **Assessment Outcomes**: Record scores/comments per template and student.

### Design & UX
- ✨ Responsive, accessible SCSS-based layout.
- ♿ Keyboard-accessible dropdown navigation.
- 📄 Print-friendly assessment outputs (existing assessment pages).
- 💾 Local draft persistence via browser storage.
- 🔍 Structured management sections grouped logically.

### Data Persistence & Portability
All management data (regions, schools, committees, teachers, curriculum, schedules, lessons, templates, results) is stored in `localStorage` for a lightweight prototype. This can be swapped for an API layer later.

#### Exports / Imports
- Per-page CSV export buttons let you download raw tabular snapshots of: Regions, Schools, Committee Members, Teachers, Curriculum Items, Teaching Schedule Entries, Lesson Plans, Assessment Templates, Assessment Results.
- CSV exports respect current filters (region, school, grade, template) producing focused datasets and dynamic file names.
- The Data Admin page provides: Export All JSON (single archive of all collections) and Import JSON (bulk restore / migration). JSON import replaces existing collections with the imported data.
- CSV format is simple header-first rows; JSON export preserves nested assessment template and result structures.

#### Dashboard
The Dashboard aggregates: total regions, schools, teachers, private committee members, curriculum items, scheduled entries, lesson plans, assessment templates, recorded assessment results, plus derived grant totals and average assessment scores.

### Business Requirements Coverage
1. Multiple regions: Region Management implemented.
2. Region to schools hierarchy: Schools link to region; region lists school IDs.
3. School types (private/govt): Captured in school record; logic branches in grants & teacher flags.
4. Private committees: Committee management per private school.
5. Govt grants per student: Grant calculator for govt schools.
6. Teacher salary/grants logic: Flags auto-set based on school type; grant totals for private teachers.
7. Teacher curriculum additions: Curriculum Management per grade & subject.
8. Teaching schedule planning: Teaching Schedule component referencing curriculum items.
9. Lesson plans: Lesson Plans component linking schedule & curriculum.
10. Assessment design/outcomes: Custom template designer + outcomes recording.

> Note: This is a prototype. Authentication, role-based access, multi-user concurrency, and backend persistence are not yet implemented.

## 🛠️ Technology Stack

- **Frontend Framework**: Angular 19
- **Styling**: SCSS with custom responsive design
- **Routing**: Angular Router with lazy loading
- **Build Tool**: Angular CLI
- **Package Manager**: npm
 - **Data Layer Abstraction**: Swappable `DataProvider` (local storage now, backend-ready)

## 🚀 Getting Started

### Prerequisites

Before running this project, ensure you have the following installed:

1. **Node.js** (version 16 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **Angular CLI**
   ```bash
   npm install -g @angular/cli
   ```

### Installation & Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   ng serve
   ```

3. **Open your browser**
   Navigate to `http://localhost:4200` to view the website

## ⚠️ Important Note

**After installation, you may need to restart your terminal or VS Code to ensure Node.js and npm are properly recognized in your PATH.** If you encounter "command not found" errors, please restart VS Code and try again.

## 📞 Support
## 🔄 Next Steps / Enhancement Ideas
- Replace localStorage with a backend API (see `BACKEND_PLAN.md`).
- Add authentication & role-based access (Admin, RegionOfficer, SchoolAdmin, Teacher, CommitteeMember).
- Extend print support to additional pages (regions, schools, committees) & add multi-section print summaries.
- Extend analytics dashboards (attendance trends, assessment distributions, curriculum coverage heatmaps).
- Add validation & input sanitization layers + stronger form UX.
- Internationalization (i18n) for multilingual support.
- Automated scheduled backups & diff-aware import (merge vs replace with conflict report).
- Optional GraphQL layer for complex assessment analytics.

## Backend Abstraction Layer & Repository Pattern

### DataProvider Injection & Swapping
The app uses a `DataProvider` injection token (`DATA_PROVIDER`) to decouple data access from storage implementation. This enables seamless switching between local and backend persistence.

Providers:
- `LocalDataProvider`: Wraps synchronous `LocalStoreService` with Promise APIs for local development and prototyping.
- `HttpDataProvider`: Implements CRUD via Angular `HttpClient` for REST API integration (see `BACKEND_PLAN.md`).

To swap providers:
1. In `app.config.ts`, change:
   ```typescript
   { provide: DATA_PROVIDER, useClass: LocalDataProvider }
   ```
   to
   ```typescript
   { provide: DATA_PROVIDER, useClass: HttpDataProvider }
   ```
2. Ensure `API_BASE_URL` is set to your backend endpoint.
3. All repositories and components will use the new provider automatically.

### Repository Pattern
Each entity (region, school, teacher, committee, curriculum, schedule, lesson, assessment template, assessment result) has a dedicated repository class (e.g., `RegionRepository`, `SchoolRepository`).
- Repositories encapsulate async CRUD operations and are injected into components.
- Components call repository methods (`list`, `get`, `save`, `remove`, `clear`) and update signals via async `refresh()`.
- This pattern enables easy migration, testability, and future caching/optimistic update strategies.

#### Example Usage
```typescript
constructor(private schoolsRepo: SchoolRepository) { this.refresh(); }
async refresh() { this.schools.set(await this.schoolsRepo.list()); }
async save() { await this.schoolsRepo.save(school); this.refresh(); }
```

### Testing Strategy
Unit tests are provided for `LocalDataProvider` and `RegionRepository` (see `src/app/services/*.spec.ts`).
- Use dependency injection override to test repositories with mock providers.
- Test CRUD, filtering, and clear logic for each repository.
- Extend tests for other repositories as needed for coverage.

### Migration Notes
- All management components now use repositories and async refresh patterns.
- To migrate to backend, swap provider and ensure backend API matches expected endpoints (see `BACKEND_PLAN.md`).
- No changes needed in component logic; only provider and backend endpoint configuration.

For questions or support:
- **Email**: support@excellenceacademy.edu
- **Phone**: (555) 123-4567

## 🔐 Authentication (Username, MFA & Optional OAuth2)

The current prototype supports multiple authentication modes:

1. Basic in-browser username/password (demo only; NOT secure)
2. Multi-Factor Authentication (MFA) for enhanced security
3. Optional OAuth2/OpenID Connect (PKCE) if configuration is provided

### Basic Login
Accessible at `/login`. Uses `AuthService.login(username, password)` for a prototype credential check and establishes a session in `localStorage`.

#### Multi-Role Mapping (Prototype)
For non-OAuth mode, multiple roles can be assigned per user via static mapping in `roles.mapping.ts` (`BASIC_ROLE_MAPPING`). Example:
```typescript
export const BASIC_ROLE_MAPPING = {
   'admin': ['Admin','Teacher','RegionOfficer','SchoolAdmin','CommitteeMember','Viewer'],
   'teacher1': ['Teacher','Viewer'],
   'viewer': ['Viewer']
};
```
If a username is not found, `DEFAULT_BASIC_ROLES` provides a fallback (`['Viewer']`).

#### Backend Role Refresh (Future)
`AuthService.refreshRolesFromBackend()` is a placeholder for integrating a real endpoint (e.g. `GET /api/users/{id}/roles`). When roles become stale (`areRolesStale()` returns true), you can invoke that method to sync them.

#### Demo Tokens
In basic mode, opaque demo tokens (`demo-access-token-*`) are generated with artificial expiries (1h access / 7d refresh) to exercise token/expiry flows without an IdP.

### Multi-Factor Authentication (MFA)

The app supports optional Multi-Factor Authentication for enhanced security. When enabled, users must verify their identity using a second factor after entering their credentials.

#### Enabling MFA
Configure MFA in `src/app/services/auth.config.ts`:
```typescript
export const mfaConfig: MfaConfig = {
  enabled: true, // Set to true to enable MFA
  methods: ['email', 'sms', 'totp'], // Supported MFA methods
  codeLength: 6,
  codeExpiry: 300, // 5 minutes
  resendDelay: 30, // 30 seconds
  maxAttempts: 3
};
```

#### MFA Flow
1. User enters username/password at `/login`
2. If MFA is enabled, `AuthService.login()` initiates MFA challenge instead of completing login
3. User is redirected to `/mfa-verify` to enter verification code
4. System displays a form for entering 6-digit code
5. User can:
   - Enter code and verify
   - Resend code (with 30-second delay)
   - Cancel and return to login
6. After successful verification, user is authenticated and redirected to intended page

#### MFA Methods Supported
- **Email**: Code sent via email (requires backend integration)
- **SMS**: Code sent via text message (requires backend integration)
- **TOTP**: Time-based one-time password (e.g., Google Authenticator)
- **Authenticator App**: Mobile app-based verification

#### Demo Mode
In prototype mode (without backend):
- Any 6-digit code is accepted on first attempt
- Special code `123456` always works
- Console logs simulate code sending
- After 3 failed attempts, MFA session is cancelled

#### Backend Integration
For production use, implement these endpoints:
- `POST /api/auth/mfa/initiate` - Trigger MFA code generation and delivery
- `POST /api/auth/mfa/verify` - Validate user-entered code
- `POST /api/auth/mfa/resend` - Resend verification code

#### Security Features
- **Max Attempts**: Prevents brute force attacks (default: 3 attempts)
- **Code Expiry**: Codes expire after 5 minutes
- **Resend Delay**: 30-second cooldown between resend requests
- **Session Tracking**: Each MFA challenge has unique session ID
- **Return URL Preservation**: Redirects to intended destination after verification

#### State Management
`AuthService` tracks MFA state with signals:
- `mfaRequired()` - Whether MFA verification is pending
- `mfaSession` - Unique session identifier
- `mfaAttempts` - Number of verification attempts
- `mfaLastResend` - Timestamp of last code resend
- `pendingUser` - Username awaiting MFA verification

#### Route Protection
The `authGuard` automatically handles MFA state:
- If user not authenticated → redirect to login or OAuth
- If MFA required → redirect to `/mfa-verify`
- If fully authenticated → allow access

#### Testing
See `mfa-verify.spec.ts` for test coverage of:
- Successful verification
- Invalid code handling
- Resend functionality
- Cancel flow
- Max attempts enforcement

### Enabling OAuth2 / OpenID Connect
To enable secure login, set `oauthConfig` in `src/app/services/auth.config.ts`:
```typescript
export const oauthConfig: OAuthConfig = {
   issuer: 'https://auth.example.com/realms/school',
   clientId: 'school-web',
   redirectUri: window.location.origin + '/auth/callback',
   scope: 'openid profile email'
};
```

With this set:
- Header shows "Secure Login" button instead of username/password link.
- PKCE flow starts (`beginOAuthLogin()`), redirecting user to identity provider.
- After consent, provider redirects to `/auth/callback` (add a route/component to call `handleOAuthCallback()`).
- `AuthService.handleOAuthCallback()` exchanges code for tokens and extracts a display name from `id_token`.
- Access token is attached to outgoing HTTP calls by `authTokenInterceptor`.

### Adding Callback Route
Create a lightweight component `AuthCallbackComponent` that calls:
```typescript
ngOnInit() { this.auth.handleOAuthCallback().then(ok => this.router.navigateByUrl(ok ? '/' : '/login')); }
```
and register route:
```typescript
{ path: 'auth/callback', component: AuthCallbackComponent }
```

### Security Notes
- Demo token parsing does not validate signature—use a proper library (e.g. oidc-client-ts) for production.
- Refresh logic not implemented: add silent refresh or refresh token rotation later.
- Logout only clears local storage; for full logout call the provider's end-session URL.

### Interceptor
`auth-token.interceptor.ts` attaches `Authorization: Bearer <access_token>` automatically when authenticated.

### Fallback Mode
If `oauthConfig` is `null`, the app uses the basic login form. No code changes needed—just configure and deploy.

### Token & Role Caching with Expiry

`AuthService` implements automatic token lifecycle management to prevent stale or expired credentials from causing failed requests.

**Access Token Management:**
- OAuth2 tokens include `expires_in` (default: 1 hour); extracted and stored on login/refresh.
- Interceptor checks expiry before every HTTP request via `ensureValidToken()`.
- If token expires within 5-minute margin, automatic refresh is triggered using refresh token.
- If refresh fails or refresh token expired, user is logged out.

**Refresh Token:**
- Long-lived (typically 7 days from OAuth provider).
- Used automatically to obtain new access tokens without user interaction.
- Expiry tracked; if refresh token expires, logout is forced.

**Role Caching:**
- Roles cached for 15 minutes after retrieval to reduce repeated token parsing.
- `areRolesStale()` checks if cache TTL exceeded.
- Updating roles via `setRoles()` resets the TTL.

**Persistence:**
- All expiry timestamps stored in localStorage alongside tokens.
- On app restart, stale sessions (expired access token, no valid refresh) are cleared automatically.

**Methods:**
- `isAccessTokenExpired()` - Check if access token past expiry.
- `shouldRefreshAccessToken()` - True if within refresh margin.
- `refreshAccessToken()` - Exchange refresh token for new access token.
- `ensureValidToken()` - Called by interceptor; refreshes if needed, returns validity.

**Demo Mode (Basic Login):**
- Sets mock expiry: 1 hour access, 7 days refresh, 15 min role cache.
- No actual refresh implemented; tokens simply expire for testing expiry detection.

## 🛡️ Route Protection (authGuard)

Management and administrative pages are protected by an authentication guard (`authGuard`).

How it works:
- Each protected route adds `canActivate: [authGuard]` in `app.routes.ts`.
- The guard checks `AuthService.isAuthenticated()` (signal) and returns `true` to allow navigation or a redirect `UrlTree` to `/login`.
- On redirect, the router navigates to the login page (basic or OAuth2 mode depending on configuration).

Customizing:
1. Open `src/app/app.routes.ts`.
2. Add or remove `authGuard` from a route's `canActivate` array.
3. Optionally add role constraints (see below) simultaneously.

Testing:
- See `auth.guard.spec.ts` for examples verifying both allowed and denied scenarios.

## 👥 Role-Based Access (roleGuard & Route Metadata)

Beyond authentication, fine-grained authorization uses a second functional guard: `roleGuard`.

Pattern:
```typescript
{ path: 'regions', component: RegionsPage, canActivate: [authGuard, roleGuard], data: { roles: ['Admin','RegionOfficer'] } }
```

Mechanics:
- Each route requiring roles declares a `data.roles: string[]` array.
- `roleGuard` reads `AuthService.roles()` and compares membership.
- If at least one required role is present -> navigation continues; otherwise user is redirected to `/unauthorized`.

Adding Roles to a Route:
1. Locate the route in `app.routes.ts`.
2. Append `roleGuard` after `authGuard` in `canActivate`.
3. Add `data: { roles: ['DesiredRole'] }` (single) or multiple roles array.

Common Roles (prototype):
- Admin
- RegionOfficer
- SchoolAdmin
- Teacher
- CommitteeMember

Extending Roles:
- Roles are simple strings; introduce new ones by using them in `data.roles` and assigning them to the user via Role Management (see next section).
- For OAuth2, roles can be parsed from ID token claims (e.g. `realm_access.roles`). Adjust parsing logic in `auth.service.ts` accordingly.

Security Note:
- Client-side role checks improve UX but MUST be enforced server-side once a backend is integrated.

Testing:
- `role.guard.spec.ts` covers allowed and blocked navigation behavior.

## 🔧 Role Management UI (Dynamic Assignment)

The prototype includes a dynamic Role Management page (`/roles`) available only to users with the `Admin` role.

Purpose:
- Allow administrators to adjust their own (and in future others') roles for demonstration and testing without backend integration.

Usage:
1. Authenticate (basic or OAuth2) and ensure you have `Admin` in your roles list.
2. Navigate to `/roles` (or use the Roles link if present in navigation).
3. Use the multi-select / checkboxes to toggle roles; changes persist immediately via `AuthService.setRoles()` to `localStorage`.
4. Navigate to a protected page requiring a newly added role to confirm access.

Persistence & Signals:
- `AuthService` maintains a `roles` signal; updates trigger reactive guard behavior on subsequent navigations.
- Stored under a single auth session key alongside tokens and username.

Extending:
- Replace current form with an administrative user list when backend exists.
- Introduce server validation and audit logging for role changes.

Printing / Export:
- (Not applicable yet) Future enhancement could allow exporting current role assignments for audits.

## 🧪 Guard & Role Testing Strategy

Tests validate:
- `authGuard` redirects when unauthenticated.
- `roleGuard` enforces presence of any required role and redirects to `/unauthorized` when absent.
- Role Management component updates `AuthService.roles()` and persists.

See spec files in `src/app/services` and `src/app/pages/role-management` for patterns using Angular's functional guard testing.

## 🧩 Granular Permissions

In addition to role-based access, the app derives fine-grained permissions from roles to control specific CRUD actions and administrative capabilities.

### Mapping
Role → Permission expansion lives in `permissions.config.ts` (`ROLE_PERMISSIONS`). Example excerpts:

```
Admin: region.*, school.*, committee.*, teacher.*, curriculum.*, schedule.*, lesson.*, assessmentTemplate.*, assessmentResult.*, data.export, data.import, roles.manage
Teacher: teacher.read, curriculum.read, schedule.read, lesson.read/create/update, assessmentTemplate.read, assessmentResult.read/create/update
```

Each permission uses the naming pattern: `<entity>.<action>` (e.g. `school.create`, `lesson.update`). Non-CRUD actions use noun form (`data.export`, `roles.manage`).

### Derivation & Signals
`AuthService` exposes a `permissions` computed signal that expands current roles via `expandRolesToPermissions()`.

### Checking Permissions in Code
Use `AuthService.hasPermission('school.create')` for imperative checks or the structural directive:

```html
<button hasPermission="school.create" (click)="newSchool()">Add School</button>
```

If the user lacks the permission, the element is not rendered.

### Route-Level Permission Guard
Add granular checks alongside roles via `data.permissions` plus a permission guard (prototype exports functional `permissionGuard` and class-based `PermissionClassGuard` tested in specs).

```typescript
{ path: 'data-admin', component: DataAdminComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'], permissions: ['data.import','data.export'] } }
```

All listed permissions must be present for navigation to succeed.

### Adding New Permissions
1. Add permission strings to the union in `permissions.config.ts`.
2. Associate them with one or more roles in `ROLE_PERMISSIONS`.
3. Reference them in components (directive or `hasPermission`) or routes.

### Testing
`permission.guard.spec.ts` covers mapping logic and guard behavior (positive + negative cases). Extend with directive-focused tests if adding complex UI hiding logic.

### Backend Integration Notes
When integrating a backend/IdP, derive roles (or direct permissions claims) from tokens then map or use them directly. Ensure server enforces the same permission model to prevent privilege escalation.

