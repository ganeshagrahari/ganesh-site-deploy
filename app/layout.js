import { Newsreader, Schibsted_Grotesk } from "next/font/google";
import { links, profile } from "@/content/portfolio";
import Chat from "./components/Chat";
import Ink from "./components/Ink";
import "./globals.css";
import s from "./style.module.css";

const grotesk = Schibsted_Grotesk({ subsets: ["latin"], variable: "--sans" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--serif", adjustFontFallback: false });

const title = `${profile.name}, ${profile.title}`;

export const metadata = {
  title: { default: title, template: `%s | ${profile.name}` },
  description: profile.pitch,
  openGraph: { title, description: profile.pitch, type: "website" },
  icons: { icon: "/imgs/favicon.jpg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className={`${grotesk.variable} ${newsreader.variable} ${s.root}`}>
          <a className={s.skip} href="#main">
            Skip to content
          </a>
          <header className={s.bar}>
            <a className={s.brand} href="/">
              {profile.name}
            </a>
            <nav aria-label="Main">
              <a href="/#projects">Projects</a>
              <a href="/#experience">Experience</a>
              <a href="/#skills">Skills</a>
              <a href="/#contact">Contact</a>
            </nav>
            <a className={s.barResume} href={links.resume} target="_blank" rel="noopener">
              <span>View resume</span>
              <span>Resume</span>
            </a>
          </header>
          {children}
          <footer className={s.footer}>
            <p>
              {profile.name}, {profile.location}
            </p>
            <p>
              Design inspired by{" "}
              <a
                href="https://www.figma.com/community/file/1489317761448009806/morphic-free-portfolio-template"
                target="_blank"
                rel="noopener noreferrer"
              >
                Morphic - Free Portfolio Template
              </a>{" "}
              by Clonify Library
            </p>
          </footer>
          <Chat theme={s.chat} />
          <Ink />
        </div>
      </body>
    </html>
  );
}
