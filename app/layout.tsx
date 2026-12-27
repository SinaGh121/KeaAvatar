import { GeistSans } from "geist/font/sans"
import { ThemeProvider } from "@/components/theme-provider"
import "@fontsource/sora/latin-600.css"
import "./globals.css"

export const metadata = {
  metadataBase: new URL("https://avatar.keacore.com"),
  alternates: { canonical: "/" },
  icons: {
    apple: "/apple-touch-icon.png",
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  },
  openGraph: {
    images: [{ url: "/share.png", width: 1200, height: 630, alt: "KeaAvatar" }],
  },
  twitter: { card: "summary_large_image", images: ["/share.png"] },
  title: "KeaAvatar | Avatar editor",
  description: "Create and download your own Avataaars portrait.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className={GeistSans.variable}>
      <body className="antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
