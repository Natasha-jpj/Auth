  import { jwtVerify, SignJWT } from 'jose';
  import { cookies } from 'next/headers';

  const secretKey = process.env.JWT_SECRET;
  const key = new TextEncoder().encode(secretKey);

  export async function encrypt(payload: any) {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1 hour')
      .sign(key);
  }

  export async function decrypt(input: string): Promise<any> {
    const { payload } = await jwtVerify(input, key, {
      algorithms: ['HS256'],
    });
    return payload;
  }

  export async function getSession() {
    try {
      const cookieStore = await cookies();
      const session = cookieStore.get('token')?.value;
      if (!session) return null;
      return await decrypt(session);
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  export async function updateSession() {
    try {
      const cookieStore = await cookies();
      const session = cookieStore.get('token')?.value;
      if (!session) return;

      const parsed = await decrypt(session);
      parsed.expires = new Date(Date.now() + 60 * 60 * 1000);
      const res = await encrypt(parsed);
      
      const updatedCookieStore = await cookies();
      updatedCookieStore.set('token', res, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires: parsed.expires,
        sameSite: 'lax',
        path: '/',
      });
    } catch (error) {
      console.error('Error updating session:', error);
    }
  }