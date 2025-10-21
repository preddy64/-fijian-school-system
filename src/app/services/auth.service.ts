import { Injectable, computed, signal } from '@angular/core';
import { oauthConfig, mfaConfig } from './auth.config';
import { expandRolesToPermissions, Permission } from './permissions.config';
import { BASIC_ROLE_MAPPING, DEFAULT_BASIC_ROLES } from './roles.mapping';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'auth_session_v2'; // bumped for expiry support
  user = signal<string | null>(null);
  isAuthenticated = signal<boolean>(false);
  accessToken = signal<string | null>(null);
  refreshToken = signal<string | null>(null);
  roles = signal<string[]>([]);
  // Derived granular permissions from roles.
  permissions = computed<Permission[]>(() => expandRolesToPermissions(this.roles()));
  private readonly pkceKey = 'auth_pkce_v1';
  
  // Expiry tracking (epoch milliseconds)
  private accessTokenExpiry = signal<number | null>(null);
  private refreshTokenExpiry = signal<number | null>(null);
  private rolesExpiry = signal<number | null>(null);
  
  // MFA state
  mfaRequired = signal<boolean>(false);
  private mfaSession = signal<string | null>(null);
  private mfaAttempts = signal<number>(0);
  private mfaLastResend = signal<number | null>(null);
  private pendingUser = signal<string | null>(null);
  
  // Cache TTLs (milliseconds)
  private readonly ROLE_CACHE_TTL = 15 * 60 * 1000; // 15 minutes
  private readonly TOKEN_REFRESH_MARGIN = 5 * 60 * 1000; // refresh 5 min before expiry

  constructor() {
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        if (data?.user) {
          this.user.set(data.user);
          this.isAuthenticated.set(true);
          if (Array.isArray(data.roles)) this.roles.set(data.roles);
          if (data.accessToken) this.accessToken.set(data.accessToken);
          if (data.refreshToken) this.refreshToken.set(data.refreshToken);
          // Restore expiry timestamps
          if (data.accessTokenExpiry) this.accessTokenExpiry.set(data.accessTokenExpiry);
          if (data.refreshTokenExpiry) this.refreshTokenExpiry.set(data.refreshTokenExpiry);
          if (data.rolesExpiry) this.rolesExpiry.set(data.rolesExpiry);
          // Check if tokens expired while app was closed
          if (this.isAccessTokenExpired()) {
            this.logout(); // clear stale session
          }
        }
      } catch {
        // ignore corrupt
      }
    }
  }

  login(username: string, password: string): boolean {
    // Basic login (non-OAuth). Replace with backend credential check.
    if (!username || !password) return false;
    
    // If MFA is enabled, initiate MFA flow instead of direct login
    if (mfaConfig.enabled) {
      this.pendingUser.set(username);
      this.mfaRequired.set(true);
      this.mfaSession.set('demo-mfa-session-' + crypto.randomUUID());
      this.mfaAttempts.set(0);
      // In production, this would trigger backend to send MFA code
      console.log(`[MFA] Code sent to user: ${username}`);
      return false; // Don't complete login yet, need MFA verification
    }
    
    // Direct login (no MFA)
    this.completeLogin(username);
    return true;
  }

  private completeLogin(username: string) {
    this.user.set(username);
    this.isAuthenticated.set(true);
    // Multi-role mapping support
    const mapped = BASIC_ROLE_MAPPING[username.toLowerCase()] || DEFAULT_BASIC_ROLES;
    this.roles.set([...new Set(mapped)]);
    // Demo tokens: generate opaque placeholders for uniform handling
    this.accessToken.set('demo-access-token-' + crypto.randomUUID());
    this.refreshToken.set('demo-refresh-token-' + crypto.randomUUID());
    // Set demo expiry: 1 hour for access, 7 days for refresh, 15 min for roles
    const now = Date.now();
    this.accessTokenExpiry.set(now + 60 * 60 * 1000);
    this.refreshTokenExpiry.set(now + 7 * 24 * 60 * 60 * 1000);
    this.rolesExpiry.set(now + this.ROLE_CACHE_TTL);
    this.persist();
    // Clear MFA state
    this.mfaRequired.set(false);
    this.mfaSession.set(null);
    this.pendingUser.set(null);
    this.mfaAttempts.set(0);
  }

  /**
   * Verify MFA code entered by user.
   * In production, this would call backend API: POST /api/auth/mfa/verify
   */
  async verifyMfa(code: string): Promise<boolean> {
    if (!this.mfaRequired() || !this.mfaSession() || !this.pendingUser()) {
      return false;
    }

    // Check max attempts
    if (this.mfaAttempts() >= mfaConfig.maxAttempts) {
      this.cancelMfa();
      return false;
    }

    this.mfaAttempts.set(this.mfaAttempts() + 1);

    // Demo: Accept code '123456' or any 6-digit code
    // In production, verify against backend
    const isValid = /^\d{6}$/.test(code) && (code === '123456' || this.mfaAttempts() === 1);
    
    if (isValid) {
      this.completeLogin(this.pendingUser()!);
      return true;
    }

    return false;
  }

  /**
   * Resend MFA code to user.
   * In production, this would call backend API: POST /api/auth/mfa/resend
   */
  async resendMfaCode(): Promise<boolean> {
    if (!this.mfaRequired() || !this.pendingUser()) {
      return false;
    }

    // Check resend delay
    const now = Date.now();
    const lastResend = this.mfaLastResend();
    if (lastResend && (now - lastResend) < mfaConfig.resendDelay * 1000) {
      return false;
    }

    this.mfaLastResend.set(now);
    // In production, trigger backend to resend code
    console.log(`[MFA] Code resent to user: ${this.pendingUser()}`);
    return true;
  }

  /**
   * Cancel MFA flow and return to login.
   */
  cancelMfa() {
    this.mfaRequired.set(false);
    this.mfaSession.set(null);
    this.pendingUser.set(null);
    this.mfaAttempts.set(0);
    this.mfaLastResend.set(null);
  }

  /**
   * Placeholder for backend role refresh (e.g. on stale roles).
   * In production, call an endpoint: GET /api/users/{id}/roles
   */
  async refreshRolesFromBackend(): Promise<void> {
    if (!this.user()) return;
    // Demo: reuse mapping; in real implementation perform HTTP request.
    const mapped = BASIC_ROLE_MAPPING[this.user()!.toLowerCase()] || DEFAULT_BASIC_ROLES;
    this.setRoles(mapped);
  }


  private persist() {
    localStorage.setItem(this.storageKey, JSON.stringify({ 
      user: this.user(), 
      accessToken: this.accessToken(), 
      refreshToken: this.refreshToken(), 
      roles: this.roles(),
      accessTokenExpiry: this.accessTokenExpiry(),
      refreshTokenExpiry: this.refreshTokenExpiry(),
      rolesExpiry: this.rolesExpiry()
    }));
  }

  // ========== OAuth2 PKCE Flow ==========
  beginOAuthLogin() {
    if (!oauthConfig) return;
    const cfg = oauthConfig; // narrowed by guard
    const state = crypto.randomUUID();
    const verifier = this.generateCodeVerifier();
    this.generateCodeChallenge(verifier).then(challenge => {
      localStorage.setItem(this.pkceKey, JSON.stringify({ state, verifier }));
      const params = new URLSearchParams({
        response_type: 'code',
        client_id: cfg.clientId,
        redirect_uri: cfg.redirectUri,
        scope: cfg.scope,
        state,
        code_challenge: challenge,
        code_challenge_method: 'S256'
      });
      window.location.href = `${cfg.issuer}/protocol/openid-connect/auth?${params.toString()}`;
    });
  }

  async handleOAuthCallback(url: string = window.location.href) {
  if (!oauthConfig) return false;
  const cfg = oauthConfig; // narrowed
    const parsed = new URL(url);
    const code = parsed.searchParams.get('code');
    const state = parsed.searchParams.get('state');
    if (!code || !state) return false;
    const pkceRaw = localStorage.getItem(this.pkceKey);
    if (!pkceRaw) return false;
    const { verifier, state: storedState } = JSON.parse(pkceRaw);
    if (state !== storedState) return false;
    // Exchange code for tokens
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: cfg.clientId,
      redirect_uri: cfg.redirectUri,
      code_verifier: verifier
    });
    try {
    const resp = await fetch(`${cfg.issuer}/protocol/openid-connect/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });
      if (!resp.ok) return false;
      const json = await resp.json();
      this.accessToken.set(json.access_token || null);
      this.refreshToken.set(json.refresh_token || null);
      // Set token expiry from response (expires_in in seconds)
      const now = Date.now();
      if (json.expires_in) this.accessTokenExpiry.set(now + json.expires_in * 1000);
      if (json.refresh_expires_in) this.refreshTokenExpiry.set(now + json.refresh_expires_in * 1000);
      this.rolesExpiry.set(now + this.ROLE_CACHE_TTL);
      // Decode token for user (simplified; in production validate signature & use library)
      const idToken = json.id_token;
      let username: string | null = null;
      if (idToken) {
        const parts = idToken.split('.');
        if (parts.length === 3) {
          try {
            const payload = JSON.parse(atob(parts[1]));
            username = payload.preferred_username || payload.email || payload.name || 'user';
            const tokenRoles = payload.realm_access?.roles || payload.roles || [];
            if (Array.isArray(tokenRoles)) this.roles.set(tokenRoles);
          } catch {}
        }
      }
      this.user.set(username);
      this.isAuthenticated.set(true);
      this.persist();
      localStorage.removeItem(this.pkceKey);
      return true;
    } catch {
      return false;
    }
  }

  logout() {
    this.user.set(null);
    this.isAuthenticated.set(false);
    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.roles.set([]);
    this.accessTokenExpiry.set(null);
    this.refreshTokenExpiry.set(null);
    this.rolesExpiry.set(null);
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.pkceKey);
  }

  private generateCodeVerifier(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...Array.from(array))).replace(/[^A-Za-z0-9]/g, '').substring(0, 43);
  }

  setRoles(newRoles: string[]) {
    this.roles.set([...new Set(newRoles)]);
    this.rolesExpiry.set(Date.now() + this.ROLE_CACHE_TTL); // refresh cache TTL
    if (this.isAuthenticated()) this.persist();
  }

  hasPermission(permission: Permission): boolean {
    return this.permissions().includes(permission);
  }

  // ========== Token & Role Cache Management ==========
  
  isAccessTokenExpired(): boolean {
    const expiry = this.accessTokenExpiry();
    if (!expiry) return true; // no expiry = treat as expired
    return Date.now() >= expiry;
  }

  isRefreshTokenExpired(): boolean {
    const expiry = this.refreshTokenExpiry();
    if (!expiry) return true;
    return Date.now() >= expiry;
  }

  areRolesStale(): boolean {
    const expiry = this.rolesExpiry();
    if (!expiry) return false; // no expiry set = treat as fresh for basic login
    return Date.now() >= expiry;
  }

  shouldRefreshAccessToken(): boolean {
    const expiry = this.accessTokenExpiry();
    if (!expiry) return false;
    // Refresh if within margin of expiry
    return Date.now() >= (expiry - this.TOKEN_REFRESH_MARGIN);
  }

  async refreshAccessToken(): Promise<boolean> {
    if (!oauthConfig || !this.refreshToken() || this.isRefreshTokenExpired()) {
      this.logout();
      return false;
    }
    const cfg = oauthConfig;
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: this.refreshToken()!,
      client_id: cfg.clientId
    });
    try {
      const resp = await fetch(`${cfg.issuer}/protocol/openid-connect/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });
      if (!resp.ok) {
        this.logout();
        return false;
      }
      const json = await resp.json();
      this.accessToken.set(json.access_token || null);
      if (json.refresh_token) this.refreshToken.set(json.refresh_token);
      const now = Date.now();
      if (json.expires_in) this.accessTokenExpiry.set(now + json.expires_in * 1000);
      if (json.refresh_expires_in) this.refreshTokenExpiry.set(now + json.refresh_expires_in * 1000);
      this.persist();
      return true;
    } catch {
      this.logout();
      return false;
    }
  }

  async ensureValidToken(): Promise<boolean> {
    if (!this.isAuthenticated()) return false;
    if (this.isAccessTokenExpired()) {
      return await this.refreshAccessToken();
    }
    if (this.shouldRefreshAccessToken()) {
      // Fire and forget preemptive refresh
      this.refreshAccessToken().catch(() => {/* silent */});
    }
    return true;
  }

  private async generateCodeChallenge(verifier: string): Promise<string> {
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(digest));
    const base64 = btoa(String.fromCharCode(...hashArray));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}
