export const environment = {
  production: false,
  supabase: {
    url: 'https://miteamqwgmskilmzehlh.supabase.co',
    anonKey: 'sb_publishable_nXzUUvhmiE9lFGxSxmnsAw_pHQz65Gc',
  },
  api: {
    baseUrl: 'https://miteamqwgmskilmzehlh.supabase.co/rest/v1',
    timeout: 30000,
  },
  auth: {
    tokenKey: 'sp_access_token',
    refreshKey: 'sp_refresh_token',
    sessionKey: 'sp_session',
    tokenExpiryMargin: 300, // seconds before expiry to trigger refresh
  },
  app: {
    name: 'MediSaaS',
    version: '1.0.0',
    defaultLocale: 'es-MX',
    timezone: 'America/Mexico_City',
  },
};
