import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventCraft - Event Management Platform",
  description: "Create, manage, and promote events with ease",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased bg-canvas">
        {children}
      </body>
    </html>
  );
}
