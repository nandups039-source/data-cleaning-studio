import "./globals.css";
import Providers from "./Providers";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Data Cleaning Studio",
    template: "%s | Data Cleaning Studio",
  },
  description: "Clean and normalize messy data with an intuitive interface. Transform inconsistent data formats into structured, validated records.",
  keywords: ["data cleaning", "data normalization", "data validation", "ETL"],
  authors: [{ name: "Data Cleaning Studio" }],
  creator: "Data Cleaning Studio",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Data Cleaning Studio",
    description: "Clean and normalize messy data with an intuitive interface.",
    siteName: "Data Cleaning Studio",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
