import React from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Roboto, Archivo } from "next/font/google";
import "./globals.css";
import { LoadingProvider } from "../components/ui/common/landing-page/contexts/LoadingContext"; // Import LoadingProvider
import { AuthProvider } from "../hooks/AuthContext"; // Import AuthProvider

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["100", "300", "400", "500", "700", "900"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Chiron AI",
  description: "Build teaching assistants your students can talk to at 3AM",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${archivo.variable} ${geistSans.variable} ${geistMono.variable} ${inter.variable} ${roboto.variable}`}
      >
        <GoogleOAuthProvider clientId="169478335965-5n38ids5r3kpv0enp2lemo8chervfjld.apps.googleusercontent.com">
          <LoadingProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </LoadingProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
