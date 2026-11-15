import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Genesis Games | 4-Round Simulated Web3 Contest",
  description: "A 4-Round Simulated Blockchain Contest Platform with isolated EVM sandboxes, live forensics, honeypot audits, and MEV block building.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-cyber-black text-gray-100 antialiased selection:bg-cyber-neonGreen selection:text-black min-h-screen">
        {children}
      </body>
    </html>
  );
}
