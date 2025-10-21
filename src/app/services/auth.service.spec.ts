import { AuthService } from './auth.service';
import { oauthConfig } from './auth.config';

// Since oauthConfig is null in prototype, test internal helpers indirectly (code verifier & challenge)

describe('AuthService OAuth helpers', () => {
  let service: AuthService;
  beforeEach(() => {
    service = new AuthService();
    localStorage.clear();
  });

  it('generates code verifier of acceptable length', () => {
    const v = (service as any).generateCodeVerifier();
    expect(typeof v).toBe('string');
    expect(v.length).toBeGreaterThanOrEqual(32);
    expect(v.length).toBeLessThanOrEqual(64); // trimmed
  });

  it('produces SHA-256 based code challenge', async () => {
    const v = (service as any).generateCodeVerifier();
    const challenge = await (service as any).generateCodeChallenge(v);
    expect(challenge).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(challenge.length).toBeGreaterThan(30);
  });
});
