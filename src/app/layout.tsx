import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_TITLE = "OSM Quality Explorer";
const SITE_DESCRIPTION =
  "Explore intrinsic OpenStreetMap road-network quality indicators anywhere in the Philippines.";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host")?.split(",")[0];
  const candidateHost = forwardedHost ?? requestHeaders.get("host");
  const host =
    candidateHost && /^[a-z0-9.:[\]-]+$/i.test(candidateHost)
      ? candidateHost
      : "localhost:3000";
  const forwardedProtocol = requestHeaders
    .get("x-forwarded-proto")
    ?.split(",")[0];
  const protocol =
    forwardedProtocol === "http" || forwardedProtocol === "https"
      ? forwardedProtocol
      : host.startsWith("localhost")
        ? "http"
        : "https";
  const metadataBase = new URL(`${protocol}://${host}`);
  const socialImage = new URL("/og.png", metadataBase);

  return {
    metadataBase,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    applicationName: SITE_TITLE,
    category: "research",
    alternates: { canonical: new URL("/", metadataBase) },
    openGraph: {
      type: "website",
      locale: "en_PH",
      siteName: SITE_TITLE,
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: metadataBase,
      images: [
        {
          url: socialImage,
          width: 1731,
          height: 909,
          alt: "OSM Quality Explorer for road-network analysis across the Philippines",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: [socialImage],
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-PH"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
