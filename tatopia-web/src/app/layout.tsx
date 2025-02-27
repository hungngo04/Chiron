import type { Metadata } from "next";
import RootLayout from "./RootLayout"; // Import the client wrapper

export const metadata: Metadata = {
  title: "Chiron AI",
  description: "Build teaching assistants your students can talk to at 3AM",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootLayout>{children}</RootLayout>;
}
