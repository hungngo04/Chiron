import RootLayout from "./RootLayout"; // Import the client wrapper

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootLayout>{children}</RootLayout>;
}
