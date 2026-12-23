import type { Metadata } from "next";
import { kapwaSans, kapwaMono } from "./fonts";
import { Toaster } from "react-hot-toast";
import "./globals.css";

import LanguageProvider from "@/translation/LanguageProvider";
import Header from "@/components/layout/Header";
import TopBanner from "@/components/layout/TopBanner";
import Footer from "@/components/layout/Footer";
import OfflineSupport from "@/components/layout/OfflineSupport";
import ScrollToTop from "@/components/ui/ScrollToTop";

export const metadata: Metadata = {
  metadataBase: new URL("https://betteriligancity.org"),
  title: {
    default: "BetterIliganCity.org",
    template: "%s | BetterIliganCity.org",
  },
  description:
    "A modernized, volunteer-driven portal to access government services, public data, and resources for the people of Iligan.",
  openGraph: {
    siteName: "BetterIligan",
    locale: "en_PH",
    type: "website",
    url: "https://betteriligancity.org",
  },
  twitter: {
    card: "summary_large_image",
  },
  facebook: {
    appId: "1036061575471786",
  },
  other: {
    "fb:app_id": "1036061575471786",
    "og:logo": "https://betteriligancity.org/icon.png",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${kapwaSans.variable} ${kapwaMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col from-slate-50">
        <LanguageProvider>
          <OfflineSupport />
          <TopBanner />
          <Header />
          <ScrollToTop />
          <main className="flex grow flex-col">{children}</main>
          <Footer />
          <Toaster
            position="top-center"
            containerClassName="max-sm:!items-center max-sm:!justify-start"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: "12px",
                background: "#333",
                color: "#fff",
              },
            }}
          />
        </LanguageProvider>
      </body>
    </html>
  );
}
