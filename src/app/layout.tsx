import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import ThemeToggle from "@/components/ThemeToggle";
import { site } from "@/site";
import "./globals.css";


export const metadata: Metadata = {
  title: {
    default: "Token by Token — how LLM apps actually work",
    template: "%s · Token by Token",
  },
  description:
    "Free, animated, step-by-step lessons on how LLM apps work: tokens, next-token prediction, embeddings, RAG and tool calling.",
};

// Runs before paint so there's no light/dark flash. Storage access is guarded.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark")}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 flex h-[57px] shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--panel)]/90 px-4 backdrop-blur">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <Logo />
            <span>
              Token <span className="text-[var(--accent)]">by</span> Token
            </span>
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/#lessons" className="btn-ghost hidden rounded-lg px-3 py-1.5 sm:inline-block">
              Lessons
            </Link>
            <a
              href={site.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost rounded-lg px-3 py-1.5"
            >
              GitHub
            </a>
            <ThemeToggle />
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}

function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="5" width="6" height="14" rx="2" fill="var(--accent)" opacity="0.35" />
      <rect x="9" y="5" width="6" height="14" rx="2" fill="var(--accent)" opacity="0.65" />
      <rect x="17" y="5" width="6" height="14" rx="2" fill="var(--accent)" />
    </svg>
  );
}
