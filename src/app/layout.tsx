import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const themeInitScript = `(function(){var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),c=document.createElement("meta"),t;c.name="theme-color";try{t=localStorage.getItem("theme")}catch(e){}function a(){var r=t==="dark"||t==="light"?t:m.matches?"dark":"light";d.classList.remove("light","dark");d.classList.add(r);d.style.colorScheme=r;c.content=r==="dark"?"#111110":"#fdfdfc"}a();document.head.appendChild(c);m.addEventListener("change",function(){a()});addEventListener("storage",function(e){if(e.key==="theme"||e.key===null){t=e.newValue;a()}});window.__toggleTheme=function(){var n=d.classList.contains("dark")?"light":"dark";t=n===(m.matches?"dark":"light")?"system":n;try{localStorage.setItem("theme",t)}catch(e){}a();window.dispatchEvent(new CustomEvent("theme-change",{detail:n}))}})();`;

export const metadata: Metadata = {
  title: "Catholic Creator Skills",
  description:
    "Zero-network Agent Skills for Catholic writers, speakers, podcasters, and educators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} bg-gray-100 text-gray-1200 font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
