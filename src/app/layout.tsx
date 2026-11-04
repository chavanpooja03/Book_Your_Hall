import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RadhaKrishnan Mangal Karyalay",
  description: "A welcoming venue for weddings and celebrations.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
