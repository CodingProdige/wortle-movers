"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import WortelLogo from "./WortelLogo";

const navItems = [
  { label: "How it works", href: "/#how-it-works", sectionId: "how-it-works" },
  { label: "Services", href: "/#services", sectionId: "services" },
  { label: "Starting Rates", href: "/#rates", sectionId: "rates" },
  { label: "FAQs", href: "/#faqs", sectionId: "faqs" },
  { label: "About", href: "/about", path: "/about" },
  { label: "Contact", href: "/#contact", sectionId: "contact" },
];

export default function LandingHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }

    const sectionIds = navItems.map((item) => item.sectionId).filter(Boolean) as string[];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];

    const updateFromHash = () => {
      const hash = window.location.hash.replace("#", "");

      if (sectionIds.includes(hash)) {
        setActiveSection(hash);
      }
    };

    updateFromHash();
    window.addEventListener("hashchange", updateFromHash);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry?.target.id) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        rootMargin: "-34% 0px -48% 0px",
        threshold: [0.08, 0.18, 0.32],
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      window.removeEventListener("hashchange", updateFromHash);
      observer.disconnect();
    };
  }, [pathname]);

  function isActive(item: (typeof navItems)[number]) {
    if (item.path) {
      return pathname === item.path;
    }

    return pathname === "/" && item.sectionId === activeSection;
  }

  return (
    <>
      <header className="absolute left-0 top-0 z-30 flex w-full items-center justify-between px-[clamp(1.75rem,7vw,2.15rem)] pt-[clamp(3.8rem,14vw,4.35rem)] sm:px-8 sm:pt-5 lg:px-[52px] lg:pt-[26px]">
        <WortelLogo />
        <nav className="hidden items-center gap-7 text-[0.92rem] font-black text-[#071226] md:flex lg:gap-[38px] lg:text-[1rem]">
          {navItems.map((item) => {
            const active = isActive(item);

            return (
              <a
                key={item.label}
                href={item.href}
                className={`relative whitespace-nowrap py-2 transition-colors hover:text-[#FF7900] ${
                  active ? "text-[#FF7900] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:rounded-full after:bg-[#FF7900]" : ""
                }`}
                aria-current={active ? "page" : undefined}
                onClick={() => item.sectionId && setActiveSection(item.sectionId)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
        <button
          className="flex h-[2.3rem] w-[2.3rem] flex-col items-center justify-center gap-[0.32rem] md:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span
            className={`h-[0.18rem] w-[1.75rem] rounded-full bg-[#071226] transition ${isMenuOpen ? "translate-y-[0.5rem] rotate-45" : ""}`}
          />
          <span className={`h-[0.18rem] w-[1.75rem] rounded-full bg-[#071226] transition ${isMenuOpen ? "opacity-0" : ""}`} />
          <span
            className={`h-[0.18rem] w-[1.75rem] rounded-full bg-[#071226] transition ${isMenuOpen ? "-translate-y-[0.5rem] -rotate-45" : ""}`}
          />
        </button>
      </header>

      {isMenuOpen ? (
        <div className="absolute inset-x-[clamp(1.25rem,6vw,2rem)] top-[clamp(7.4rem,29vw,8.8rem)] z-30 rounded-[1.35rem] bg-white/92 p-3 shadow-[0_1.5rem_4rem_rgba(15,23,42,0.16)] backdrop-blur-md md:hidden">
          <nav className="flex flex-col divide-y divide-[#F0E2D4] text-[0.98rem] font-black text-[#071226]">
            {navItems.map((item) => {
              const active = isActive(item);

              return (
                <a
                  key={item.label}
                  href={item.href}
                  className={`py-3.5 text-left transition hover:text-[#FF7900] ${active ? "text-[#FF7900]" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (item.sectionId) {
                      setActiveSection(item.sectionId);
                    }
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      ) : null}
    </>
  );
}
