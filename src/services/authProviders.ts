/// <reference types="vite/client" />
/**
 * Provider Abstractions for Mail.ru and my.gov.uz
 * Official OAuth/OIDC/API integration abstractions with strict secret security.
 */

export interface AuthProviderConfig {
  clientId?: string;
  clientSecret?: string;
  redirectUri?: string;
  authorizationEndpoint?: string;
  tokenEndpoint?: string;
  userInfoEndpoint?: string;
}

export interface ExternalUser {
  id: string;
  email?: string;
  fullName?: string;
  avatarUrl?: string;
  provider: string;
}

/**
 * Mail.ru Auth Provider Abstraction
 */
export class MailRuAuthProvider {
  private config: AuthProviderConfig;

  constructor(config?: AuthProviderConfig) {
    this.config = {
      clientId: import.meta.env.VITE_MAILRU_CLIENT_ID || '',
      redirectUri: import.meta.env.VITE_MAILRU_REDIRECT_URI || `${window.location.origin}/auth/mailru/callback`,
      ...config,
    };
  }

  /**
   * Check if Mail.ru OAuth is configured with valid official credentials
   */
  public isConfigured(): boolean {
    return Boolean(this.config.clientId && this.config.clientId.trim().length > 0);
  }

  /**
   * Initiates Mail.ru login flow or displays configuration error if unconfigured
   */
  public async login(): Promise<never> {
    if (!this.isConfigured()) {
      throw new Error(
        "Mail.ru autentifikatsiyasi sozlangan emas. Tizim rasmiy MAILRU_CLIENT_ID va MAILRU_CLIENT_SECRET sozlangan bo'lishini talab etadi. Soxta ma'lumotlar bilan kirishga ruxsat berilmaydi."
      );
    }

    const scope = encodeURIComponent('userinfo email');
    const authUrl = `https://oauth.mail.ru/login?client_id=${this.config.clientId}&response_type=code&scope=${scope}&redirect_uri=${encodeURIComponent(
      this.config.redirectUri || ''
    )}`;
    window.location.href = authUrl;
    throw new Error("Mail.ru auth sahifasiga yo'naltirilmoqda...");
  }

  /**
   * Server-side secure authorization code exchange
   */
  public async handleCallback(code: string): Promise<ExternalUser> {
    if (!this.isConfigured()) {
      throw new Error("Mail.ru autentifikatsiyasi sozlangan emas.");
    }

    const response = await fetch('/api/auth/mailru/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Mail.ru orqali avtorizatsiyadan o'tishda xatolik");
    }

    return await response.json();
  }

  /**
   * Return current authenticated user from session if available
   */
  public async getUser(): Promise<ExternalUser | null> {
    return null;
  }

  /**
   * Log out session
   */
  public async logout(): Promise<void> {
    // Session cleanup
  }
}

/**
 * my.gov.uz (OneID / Official Government Identity Provider) Abstraction
 */
export class MyGovAuthProvider {
  private config: AuthProviderConfig;

  constructor(config?: AuthProviderConfig) {
    this.config = {
      clientId: import.meta.env.VITE_MYGOV_CLIENT_ID || '',
      redirectUri: import.meta.env.VITE_MYGOV_REDIRECT_URI || `${window.location.origin}/auth/mygov/callback`,
      ...config,
    };
  }

  /**
   * Check if my.gov.uz integration is officially configured
   */
  public isConfigured(): boolean {
    return Boolean(this.config.clientId && this.config.clientId.trim().length > 0);
  }

  /**
   * Initiates my.gov.uz official OneID SSO authorization
   */
  public async login(): Promise<never> {
    if (!this.isConfigured()) {
      throw new Error(
        "my.gov.uz (OneID) autentifikatsiyasi sozlangan emas. Tizim rasmiy MYGOV_CLIENT_ID va MYGOV_CLIENT_SECRET sozlangan bo'lishini talab etadi. Soxta va taxminiy parollar qabul qilinmaydi."
      );
    }

    const authUrl = `https://id.egov.uz/oauth2/v1/auth?response_type=code&client_id=${this.config.clientId}&redirect_uri=${encodeURIComponent(
      this.config.redirectUri || ''
    )}&scope=oneid`;
    window.location.href = authUrl;
    throw new Error("my.gov.uz tizimiga yo'naltirilmoqda...");
  }

  /**
   * Server-side authorization code callback handler
   */
  public async handleCallback(code: string): Promise<ExternalUser> {
    if (!this.isConfigured()) {
      throw new Error("my.gov.uz autentifikatsiyasi sozlangan emas.");
    }

    const response = await fetch('/api/auth/mygov/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "my.gov.uz orqali kirishda xatolik");
    }

    return await response.json();
  }

  public async getUser(): Promise<ExternalUser | null> {
    return null;
  }

  public async logout(): Promise<void> {
    // Session cleanup
  }
}

export const mailRuAuthProvider = new MailRuAuthProvider();
export const myGovAuthProvider = new MyGovAuthProvider();
