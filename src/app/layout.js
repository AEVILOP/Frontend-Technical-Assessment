import Providers from "@/components/providers/Providers";
import "./globals.css";

export const metadata = {
  title: "Admin Dashboard — DummyJSON",
  description:
    "Modern admin dashboard built with Next.js, MUI, Zustand, and NextAuth. Manage users and products with a premium dark-mode UI.",
  keywords: ["admin", "dashboard", "nextjs", "mui", "zustand"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Fonts — Inter for modern, clean typography */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
