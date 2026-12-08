import type { Metadata } from "next";
import "./globals.css";
import { MarketplaceProvider } from "@/lib/store/marketplace-context";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Toast from "@/components/layout/Toast";
import AiAssistant from "@/components/assistant/AiAssistant";
import CompareFloatingBar from "@/components/products/CompareFloatingBar";

export const metadata: Metadata = {
  title: "NEXORA | The Future of Shopping",
  description:
    "NEXORA is your destination for modern technology and lifestyle essentials. Discover thoughtfully selected products, premium quality, and a seamless shopping experience — all in one place.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-ivory text-charcoal font-sans selection:bg-lime selection:text-charcoal">
        <MarketplaceProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <Toast />
          <AiAssistant />
          <CompareFloatingBar />
        </MarketplaceProvider>
      </body>
    </html>
  );
}
