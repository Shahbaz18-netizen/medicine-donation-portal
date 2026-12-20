import { NextResponse, type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

function getSafeRedirectPath(nextParam: string | null): string {
  if (!nextParam) return '/';
  // Prevent open redirects: must be a relative path starting with '/' and not '//'
  if (nextParam.startsWith('/') && !nextParam.startsWith('//')) {
    return nextParam;
  }
  return '/';
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const nextPath = getSafeRedirectPath(searchParams.get('next'));

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent('Invalid or expired confirmation link.')}`
      );
    }

    return NextResponse.redirect(`${origin}${nextPath}`);
  } catch {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('Authentication callback failed.')}`
    );
  }
}
