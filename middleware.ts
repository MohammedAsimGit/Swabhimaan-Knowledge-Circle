import { withAuth } from "next-auth/middleware";

// Every page needs a session. Unauthenticated visitors land on /login.
// The "authorized" callback defaults to "a valid token exists".
export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|login|swabhimaan.jpg|.*\\.(?:svg|png|jpg|jpeg|ico|webp)$).*)",
  ],
};
