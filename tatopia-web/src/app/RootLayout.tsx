"use client";

import React, { useState } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LoadingProvider } from "../components/ui/common/landing-page/contexts/LoadingContext"; 
import { Geist, Geist_Mono, Inter, Roboto, Archivo } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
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

export const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Ensure QueryClient instance persists across renders
  const [queryClient] = useState(() => new QueryClient());

  return (
    <html lang="en">
      <body
        className={`${archivo.variable} ${geistSans.variable} ${geistMono.variable} ${inter.variable} ${roboto.variable}`}
      >
        {/* Wrap the entire app with QueryClientProvider, GoogleOAuthProvider, and LoadingProvider */}
        <QueryClientProvider client={queryClient}>
          <GoogleOAuthProvider clientId="169478335965-5n38ids5r3kpv0enp2lemo8chervfjld.apps.googleusercontent.com">
            <LoadingProvider>
              {children}
            </LoadingProvider>
          </GoogleOAuthProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
