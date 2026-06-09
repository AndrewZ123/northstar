export { default } from 'next-auth/middleware';

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|icons|manifest.json|favicon.ico|login|register|onboarding).*)',
  ],
};