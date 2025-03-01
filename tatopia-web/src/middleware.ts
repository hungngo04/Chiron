import { NextRequest, NextResponse } from "next/server";
import { jwtVerify, JWTPayload } from "jose";

// Convert the secret key to Uint8Array (required by `jose`)
const secretKey = new TextEncoder().encode("fuckthisshit");

// Define the expected structure of our JWT payload
interface UserPayload extends JWTPayload {
  role: string; // Explicitly define the `role` field
}

// Define role-protected routes
const roleProtectedRoutes: Record<string, string[]> = {
  "/admin": ["admin"],
  "/professor": ["admin", "professor"],
  "/professor/dashboard": ["admin", "professor"],
  "/professor/ai-chatbot": ["admin", "professor"],
  "/professor/ai-summary": ["admin", "professor"],
  "/professor/class-management": ["admin", "professor"],
  "/professor/upload-material": ["admin", "professor"],
  "/student": ["admin", "student"],
  "/student/dashboard": ["admin", "student"],
  "/student/chat": ["admin", "student"],
  "/student/conversations": ["admin", "student"],
};

export async function middleware(req: NextRequest) {
  console.log("🔍 Middleware running for:", req.nextUrl.pathname);

  // Extract token from cookies
  const token = req.cookies.get("access_token")?.value;

  if (!token) {
    console.log("❌ No token found, redirecting...");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    console.log("✅ Token found, verifying...");

    // Verify JWT using `jose`
    const { payload } = await jwtVerify<UserPayload>(token, secretKey, {
      algorithms: ["HS256"],
    });

    // Ensure `payload.role` exists
    if (!payload.role) {
      console.log("❌ Missing role in token payload");
      // return NextResponse.redirect(new URL("/login", req.url));
    }

    const allowedRoles = roleProtectedRoutes[req.nextUrl.pathname];

    if (!allowedRoles.includes(payload.role)) {
      console.log("❌ Unauthorized role, redirecting...");
      // return NextResponse.redirect(new URL("/error/403", req.url));
    }

    console.log("✅ Middleware check passed!");
    return NextResponse.next();
  } catch (error) {
    console.log("⚠️ Token verification failed:", error);
    // return NextResponse.redirect(new URL("/login", req.url));
  }
}

// Apply middleware to protected routes
export const config = {
  matcher: [
    "/admin",
    "/professor",
    "/professor/dashboard",
    "/professor/ai-chatbot",
    "/professor/ai-summary",
    "/professor/class-management",
    "/professor/upload-material",
    "/student",
    "/student/dashboard",
    "/student/chat",
    "/student/conversations",
  ],
};
