import type { ReactNode } from "react";
import "./globals.css";

const vercelTelemetryScript = `if(!["localhost","127.0.0.1","::1"].includes(location.hostname)){window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};for(const src of["/_vercel/insights/script.js","/_vercel/speed-insights/script.js"]){const el=document.createElement("script");el.defer=true;el.src=src;document.head.appendChild(el)}}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <>
      <link rel="icon" href="/favicon.ico" />
      <meta
        name="keywords"
        content="portfolio, developer, trevor, trevor gerald, trevor gerald portfolio"
      />
      <meta name="author" content="Trevor Gerald" />
      {children}
      <script>{vercelTelemetryScript}</script>
    </>
  );
}
