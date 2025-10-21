
import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { oauthConfig } from './auth.config';

export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  
  // If fully authenticated, allow access
  if (auth.isAuthenticated()) return true;
  
  // If MFA is required, redirect to MFA verification page
  if (auth.mfaRequired()) {
    sessionStorage.setItem('mfa_return_url', route.url.toString());
    return router.parseUrl('/mfa-verify');
  }
  
  // If OAuth is enabled, redirect to external auth (e.g., Microsoft Auth)
  if (oauthConfig && oauthConfig.issuer && oauthConfig.clientId && oauthConfig.redirectUri) {
    // Build Microsoft Auth URL (example for Azure AD v2 endpoint)
    const params = new URLSearchParams({
      client_id: oauthConfig.clientId,
      response_type: 'code',
      redirect_uri: oauthConfig.redirectUri,
      response_mode: 'query',
      scope: oauthConfig.scope || 'openid profile email',
      state: window.location.pathname
    });
    // Example: https://login.microsoftonline.com/common/oauth2/v2.0/authorize
    const authUrl = `${oauthConfig.issuer}/authorize?${params.toString()}`;
    window.location.href = authUrl;
    return false;
  }
  
  // Fallback: redirect to local login page
  return router.parseUrl('/login');
};
