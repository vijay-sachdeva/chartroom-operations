import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = (
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000"
  )
    .split(",")[0]
    .trim();
  const protocol = /^(localhost|127\.0\.0\.1)(:|$)/.test(host)
    ? "http"
    : "https";
  const origin = new URL(`${protocol}://${host}`);
  const image = new URL("/og.png", origin).href;
  const title = "Chartroom — Good charts. Clearer decisions.";
  const description =
    "Four simple operations charts. One connected story. A reusable Next.js reference with accessible data tables and color palettes.";
  return {
    title,
    description,
    metadataBase: origin,
    icons: { icon: "/favicon.svg" },
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        { url: image, alt: "Chartroom. Good charts. Clearer decisions." },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
