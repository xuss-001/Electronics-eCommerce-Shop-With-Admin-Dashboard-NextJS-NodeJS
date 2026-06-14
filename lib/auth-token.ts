const SESSION_TOKEN_COOKIE = 'next-auth.session-token';
const SECURE_SESSION_TOKEN_COOKIE = '__Secure-next-auth.session-token';

export function getAuthToken(): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const cookies = document.cookie.split(';');

  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();

    if (cookie.startsWith(`${SESSION_TOKEN_COOKIE}=`)) {
      return cookie.substring(SESSION_TOKEN_COOKIE.length + 1);
    }

    if (cookie.startsWith(`${SECURE_SESSION_TOKEN_COOKIE}=`)) {
      return cookie.substring(SECURE_SESSION_TOKEN_COOKIE.length + 1);
    }
  }

  return null;
}

export async function getServerAuthToken(): Promise<string | null> {
  if (typeof window !== 'undefined') {
    return getAuthToken();
  }

  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();

    const secureToken = cookieStore.get(SECURE_SESSION_TOKEN_COOKIE)?.value;
    if (secureToken) return secureToken;

    const token = cookieStore.get(SESSION_TOKEN_COOKIE)?.value;
    if (token) return token;

    return null;
  } catch {
    return null;
  }
}

export function buildAuthHeader(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function buildServerAuthHeader(): Promise<Record<string, string>> {
  const token = await getServerAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
