import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:5173";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const title = "Mỹ Đình — Tuổi 19 rực rỡ";
  const description = "Một món quà sinh nhật được viết bằng ánh sáng dành riêng cho Mỹ Đình.";
  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: "vi_VN", images: [{ url: `${origin}/og.png`, width: 1536, height: 1024, alt: "Happy 19th Birthday Mỹ Đình — chiếc bánh được vẽ bằng pháo hoa" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${origin}/og.png`] },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
