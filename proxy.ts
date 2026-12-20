import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

function getDashboardForRole(role: string | null | undefined): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'receiver') return '/receiver/dashboard';
  return '/donor/dashboard';
}

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isProtectedRoute =
    pathname.startsWith('/donor') ||
    pathname.startsWith('/receiver') ||
    pathname.startsWith('/admin');
  const isAuthPage = pathname === '/login' || pathname === '/register';

  if (!user && isProtectedRoute) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isProtectedRoute || isAuthPage)) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .single();

    if (!profile || profile.is_active === false) {
      if (isProtectedRoute) {
        await supabase.auth.signOut();
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('error', 'Your account is inactive or unavailable.');
        return NextResponse.redirect(loginUrl);
      }
      return response;
    }

    const userRole = profile.role;
    const ownDashboard = getDashboardForRole(userRole);

    if (isAuthPage) {
      return NextResponse.redirect(new URL(ownDashboard, request.url));
    }

    if (pathname.startsWith('/admin') && userRole !== 'admin') {
      return NextResponse.redirect(new URL(ownDashboard, request.url));
    }
    if (pathname.startsWith('/donor') && userRole !== 'donor') {
      return NextResponse.redirect(new URL(ownDashboard, request.url));
    }
    if (pathname.startsWith('/receiver') && userRole !== 'receiver') {
      return NextResponse.redirect(new URL(ownDashboard, request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
