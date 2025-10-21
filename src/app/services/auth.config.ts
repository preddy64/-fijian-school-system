export interface OAuthConfig {
  issuer: string; // e.g. https://auth.example.com/realms/school
  clientId: string;
  redirectUri: string; // window.location.origin + '/auth/callback'
  scope: string; // e.g. 'openid profile email'
}

export interface MfaConfig {
  enabled: boolean;
  methods: ('sms' | 'email' | 'totp' | 'authenticator')[];
  codeLength: number; // typically 6
  codeExpiry: number; // seconds
  resendDelay: number; // seconds before allowing resend
  maxAttempts: number; // max verification attempts before lockout
}

export const oauthConfig: OAuthConfig | null = null; // Set to object to enable OAuth2 login.

export const mfaConfig: MfaConfig = {
  enabled: true, // Set to true to enable MFA
  methods: ['email', 'sms', 'totp'], // Supported MFA methods
  codeLength: 6,
  codeExpiry: 300, // 5 minutes
  resendDelay: 30, // 30 seconds
  maxAttempts: 3
};
