import { Geist, Geist_Mono, Fredoka } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata = {
  title: "Know-it",
  description: "Know-it — juegos de preguntas modernos y colaborativos",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable} ${fredoka.variable}`}>
        <div className="app-shell">
          <div className="watermarks" aria-hidden>
            <span className="qmark" style={{ left: '10%', top: '20%', fontSize: 200 }}>?</span>
            <span className="qmark" style={{ left: '30%', top: '70%', fontSize: 160 }}>?</span>
            <span className="qmark" style={{ left: '60%', top: '10%', fontSize: 220 }}>?</span>
            <span className="qmark" style={{ left: '80%', top: '50%', fontSize: 140 }}>?</span>
            <span className="qmark" style={{ left: '50%', top: '40%', fontSize: 180 }}>?</span>
          </div>

          <header className="site-header">
            <div className="container header-inner center-brand">
              <div style={{ textAlign: 'center' }}>
                <Link href="/" className="brand center">Know-it</Link>
                <div className="brand-subtitle">Juegos · Preguntas</div>
              </div>
            </div>
          </header>

          <main className="container app-main">{children}</main>

          <footer className="site-footer">
            <div className="container footer-inner">© {new Date().getFullYear()} Know-it · Hecho con ❤️ · Creadores: Ivan Maymo, Fiorella Lancissi, Franco Pietrafesa</div>
          </footer>
        </div>
      </body>
    </html>
  );
}
 
