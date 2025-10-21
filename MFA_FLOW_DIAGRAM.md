# Multi-Factor Authentication Flow Diagram

## High-Level Flow

```
┌─────────────┐
│   User      │
│  Visits     │
│  /login     │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Login Page     │
│  Enter:         │
│  - Username     │
│  - Password     │
└──────┬──────────┘
       │
       ▼
┌─────────────────────────┐
│  AuthService.login()    │
│  Validates credentials  │
└──────┬──────────────────┘
       │
       ▼
   MFA Enabled?
       │
   ┌───┴───┐
   │       │
  NO      YES
   │       │
   │       ▼
   │   ┌─────────────────────┐
   │   │  Initiate MFA       │
   │   │  - Set mfaRequired  │
   │   │  - Create session   │
   │   │  - Send code        │
   │   └──────┬──────────────┘
   │          │
   │          ▼
   │   ┌──────────────────┐
   │   │  Redirect to     │
   │   │  /mfa-verify     │
   │   └──────┬───────────┘
   │          │
   │          ▼
   │   ┌─────────────────────────┐
   │   │  MFA Verify Page        │
   │   │  - Enter 6-digit code   │
   │   │  - [Resend] button      │
   │   │  - [Cancel] button      │
   │   └──────┬──────────────────┘
   │          │
   │          ▼
   │   ┌─────────────────────────┐
   │   │  verifyMfa(code)        │
   │   │  - Check session        │
   │   │  - Validate code        │
   │   │  - Track attempts       │
   │   └──────┬──────────────────┘
   │          │
   │      ┌───┴────┐
   │      │        │
   │   VALID    INVALID
   │      │        │
   │      │        ▼
   │      │   ┌─────────────────┐
   │      │   │  Show Error     │
   │      │   │  Increment      │
   │      │   │  Attempts       │
   │      │   └────┬────────────┘
   │      │        │
   │      │    Max Attempts?
   │      │        │
   │      │    ┌───┴───┐
   │      │    │       │
   │      │   NO      YES
   │      │    │       │
   │      │    │       ▼
   │      │    │   ┌────────────┐
   │      │    │   │ cancelMfa()│
   │      │    │   │ Return to  │
   │      │    │   │ Login      │
   │      │    │   └────────────┘
   │      │    │
   │      │    └───► Retry
   │      │
   │      ▼
   │   ┌─────────────────────────┐
   │   │  completeLogin()        │
   │   │  - Set authenticated    │
   │   │  - Set tokens           │
   │   │  - Set roles            │
   │   │  - Clear MFA state      │
   │   └──────┬──────────────────┘
   │          │
   └──────────┘
       │
       ▼
┌────────────────────┐
│  Redirect to       │
│  Dashboard/        │
│  Intended Page     │
└────────────────────┘
```

## State Management

```
┌─────────────────────────────────────────────┐
│           AuthService State                 │
├─────────────────────────────────────────────┤
│  Signals:                                   │
│  - user: string | null                      │
│  - isAuthenticated: boolean                 │
│  - mfaRequired: boolean                     │
│  - roles: string[]                          │
│  - permissions: Permission[]                │
│                                             │
│  Private Signals:                           │
│  - mfaSession: string | null                │
│  - mfaAttempts: number                      │
│  - mfaLastResend: number | null             │
│  - pendingUser: string | null               │
│                                             │
│  Tokens:                                    │
│  - accessToken: string | null               │
│  - refreshToken: string | null              │
│  - accessTokenExpiry: number | null         │
│  - refreshTokenExpiry: number | null        │
└─────────────────────────────────────────────┘
```

## Route Guard Flow

```
┌──────────────────┐
│  User navigates  │
│  to protected    │
│  route           │
└────────┬─────────┘
         │
         ▼
┌──────────────────────┐
│   authGuard()        │
│   Check state        │
└────────┬─────────────┘
         │
    ┌────┴────┐
    │         │
Authenticated?
    │         │
   YES       NO
    │         │
    │    ┌────┴────┐
    │    │         │
    │  MFA Required?
    │    │         │
    │   YES       NO
    │    │         │
    │    │    ┌────┴─────┐
    │    │    │          │
    │    │  OAuth     Basic
    │    │  Enabled?  Login
    │    │    │          │
    │    │   YES        NO
    │    │    │          │
    │    │    ▼          ▼
    │    │  Redirect  Redirect
    │    │  to OAuth  to /login
    │    │    │          │
    │    ▼    └──────────┘
    │  Redirect
    │  to /mfa-verify
    │    │
    └────┴──────────────────┐
                            │
                            ▼
                    ┌───────────────┐
                    │  Allow access │
                    │  to route     │
                    └───────────────┘
```

## Component Interaction

```
┌──────────────────┐
│  Login           │
│  Component       │
└────────┬─────────┘
         │ submit()
         ▼
┌──────────────────────────┐
│  AuthService.login()     │
│  - Validate credentials  │
│  - Check MFA config      │
└────────┬─────────────────┘
         │
    MFA Enabled?
         │
        YES
         │
         ▼
┌──────────────────────────┐
│  Set MFA signals:        │
│  - mfaRequired = true    │
│  - pendingUser = username│
│  - mfaSession = UUID     │
│  - mfaAttempts = 0       │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Router.navigateByUrl    │
│  ('/mfa-verify')         │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  MfaVerify Component     │
│  - Check mfaRequired()   │
│  - Show code input       │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  User enters code        │
│  and clicks Verify       │
└────────┬─────────────────┘
         │ submit()
         ▼
┌──────────────────────────┐
│  AuthService.verifyMfa() │
│  - Validate code         │
│  - Check attempts        │
└────────┬─────────────────┘
         │
    Valid Code?
         │
        YES
         │
         ▼
┌──────────────────────────┐
│  completeLogin()         │
│  - Set authenticated     │
│  - Clear MFA state       │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Router.navigateByUrl    │
│  (returnUrl or '/')      │
└──────────────────────────┘
```

## Security Layers

```
┌───────────────────────────────────────────────┐
│              Layer 1: Configuration           │
│  - MFA enabled/disabled                       │
│  - Code length, expiry, max attempts          │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────┐
│              Layer 2: Session                 │
│  - Unique session ID per MFA challenge        │
│  - Session expires with code                  │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────┐
│              Layer 3: Attempts                │
│  - Track verification attempts                │
│  - Lock after max attempts (default: 3)       │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────┐
│              Layer 4: Code Expiry             │
│  - Codes expire after 5 minutes               │
│  - Must request new code after expiry         │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────┐
│              Layer 5: Resend Cooldown         │
│  - 30-second delay between resend requests    │
│  - Prevents code flooding                     │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────┐
│              Layer 6: Route Guards            │
│  - Enforce MFA verification before access     │
│  - Preserve intended destination              │
└───────────────────────────────────────────────┘
```

## Data Flow

```
┌──────────┐          ┌─────────────┐          ┌──────────┐
│  Login   │────1────▶│   Auth      │────2────▶│   MFA    │
│  Page    │          │   Service   │          │  Verify  │
└──────────┘          └─────────────┘          └──────────┘
     ▲                       │                        │
     │                       │                        │
     │          ┌────────────┴────────────┐           │
     │          │                         │           │
     │          ▼                         ▼           │
     │    ┌──────────┐              ┌─────────┐      │
     │    │  Local   │              │ Session │      │
     │    │ Storage  │              │ Storage │      │
     │    └──────────┘              └─────────┘      │
     │          │                         │           │
     │          │                         │           │
     └──────────┴─────────────────────────┴───────────┘
                        3. Complete

Legend:
1. User submits credentials
2. MFA initiated, redirect to verify
3. Verification complete, return to app
```

## Backend Integration Points

```
┌──────────────────┐
│   Frontend       │
└────────┬─────────┘
         │
         │ POST /api/auth/mfa/initiate
         │ { username, method }
         ▼
┌──────────────────────────────┐
│   Backend API                │
│  - Generate 6-digit code     │
│  - Store in cache/DB         │
│  - Send via email/SMS        │
│  - Return session ID         │
└────────┬─────────────────────┘
         │
         │ { sessionId, expiresIn }
         ▼
┌──────────────────┐
│   Frontend       │
│  Store session   │
└────────┬─────────┘
         │
         │ POST /api/auth/mfa/verify
         │ { sessionId, code }
         ▼
┌──────────────────────────────┐
│   Backend API                │
│  - Validate session          │
│  - Check code match          │
│  - Check expiry              │
│  - Track attempts            │
│  - Generate auth tokens      │
└────────┬─────────────────────┘
         │
         │ { success, accessToken, refreshToken }
         ▼
┌──────────────────┐
│   Frontend       │
│  Complete auth   │
└──────────────────┘
```

---

## Key Points

1. **Two-Stage Authentication**: Credentials first, then MFA code
2. **State-Driven**: Uses Angular signals for reactive state management
3. **Session-Based**: Each MFA challenge has unique session ID
4. **Security Layers**: Multiple protections (attempts, expiry, cooldown)
5. **User-Friendly**: Clear UI with feedback and actions
6. **Extensible**: Easy to add new MFA methods or customize behavior
7. **Testable**: Full unit test coverage
8. **Production-Ready**: Clear integration path for backend API

