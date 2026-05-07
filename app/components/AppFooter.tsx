import Image from "next/image";
import WortelLogo from "./WortelLogo";

const footerIconClass = "h-full w-full";

const footerLinks = [
  {
    title: "Services",
    links: ["House Moves", "Office Moves", "Storage Moves", "Furniture Delivery"],
  },
  {
    title: "Company",
    links: ["About Us", "How It Works", "Starting Rates", "FAQs", "Contact Us"],
  },
  {
    title: "Support",
    links: ["Terms & Conditions", "Privacy Policy", "Insurance"],
  },
];

const trustItems = [
  {
    title: "No hidden fees",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className={footerIconClass} aria-hidden="true">
        <path d="M5 12.5L9.5 17L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.1" />
      </svg>
    ),
  },
  {
    title: "Quick & easy",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className={footerIconClass} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.1" />
        <path d="M12 6.5V12.5L16.5 15" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Trusted movers",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className={footerIconClass} aria-hidden="true">
        <path
          d="M12 2.5C14.7 4.8 17.8 5.9 21 5.9V12.6C21 18 17.3 22.3 12 24C6.7 22.3 3 18 3 12.6V5.9C6.2 5.9 9.3 4.8 12 2.5Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M8 12L10.7 14.7L16.5 9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const contactItems = [
  {
    title: "082 722 3783",
    description: "Mon - Sun: 7am - 8pm",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={footerIconClass} aria-hidden="true">
        <path
          d="M18.7 9.5L24.2 21L18.9 24.8C21.7 30.3 25.8 34.4 31.2 37.1L35 31.8L46.5 37.3C46.5 42.4 42.4 46.5 37.3 46.5C20.8 46.5 7.5 33.2 7.5 16.7C7.5 11.6 11.6 7.5 16.7 7.5C17.5 7.5 18.2 8.3 18.7 9.5Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "082 722 3783",
    description: "Quick replies on WhatsApp",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={footerIconClass} aria-hidden="true">
        <path
          d="M10.5 45L13.5 35.5C11.8 32.7 10.9 29.5 10.9 26.1C10.9 16 19.1 7.8 29.2 7.8C39.3 7.8 47.5 16 47.5 26.1C47.5 36.2 39.3 44.4 29.2 44.4C25.8 44.4 22.6 43.5 19.9 41.9L10.5 45Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M22.3 18.5C22.8 17.5 23.5 17.4 24.3 17.9L26.5 21.8C26.8 22.4 26.7 23 26.2 23.5L25.1 24.7C26.5 27.5 28.8 29.7 31.6 31.1L32.8 30C33.3 29.5 33.9 29.4 34.5 29.7L38.4 31.9C38.9 32.7 38.8 33.4 37.8 33.9C35.3 35.3 31.2 34.5 27 30.3C22.7 26.1 20.9 21 22.3 18.5Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    title: "hello@wortelmovers.com",
    description: "",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={footerIconClass} aria-hidden="true">
        <rect x="8" y="13" width="38" height="28" rx="4" stroke="currentColor" strokeWidth="4" />
        <path d="M10.5 16L27 29L43.5 16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Cape Town, South Africa",
    description: "Proudly serving Cape Town & Surrounding Areas",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={footerIconClass} aria-hidden="true">
        <path
          d="M27 49C27 49 43 33.5 43 20.8C43 11.9 35.8 5.5 27 5.5C18.2 5.5 11 11.9 11 20.8C11 33.5 27 49 27 49Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="21.5" r="5" stroke="currentColor" strokeWidth="4" />
      </svg>
    ),
  },
];

const socialItems = ["f", "ig", "wa", "G"];

function getFooterHref(link: string) {
  const hrefs: Record<string, string> = {
    "House Moves": "/#house-moves",
    "Office Moves": "/#office-moves",
    "Storage Moves": "/#storage-moves",
    "Furniture Delivery": "/#furniture-delivery",
    "About Us": "/about",
    "How It Works": "/#how-it-works",
    "Starting Rates": "/#rates",
    FAQs: "/#faqs",
    "Help Center": "/#contact",
    "Booking Guide": "/#how-it-works",
    "Terms & Conditions": "/#contact",
    "Privacy Policy": "/#contact",
    Insurance: "/#rates",
    "Contact Us": "/#contact",
    Admin: "/admin",
  };

  return hrefs[link] || "#";
}

function SocialRow() {
  return (
    <div className="mt-7 flex items-center gap-3">
      {socialItems.map((item) => (
        <a
          key={item}
          href="/#contact"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D9D4CC] bg-white text-[1rem] font-black text-[#071226] transition hover:border-[#FF7900] hover:text-[#FF7900]"
          aria-label={`Wortel Movers social link ${item}`}
        >
          {item}
        </a>
      ))}
    </div>
  );
}

function PaymentRow() {
  return (
    <Image
      src="/badges/stripe-badge.png"
      alt="Powered by Stripe"
      width={500}
      height={130}
      className="h-auto w-[12rem] object-contain md:w-[15rem]"
    />
  );
}

export default function AppFooter() {
  return (
    <footer className="bg-[#FFFBF5] px-[clamp(1rem,5vw,1.5rem)] pb-10 pt-8 text-[#071226] md:px-6 md:pb-14 md:pt-12">
      <div className="mx-auto max-w-[1240px] overflow-hidden rounded-[1.6rem] border border-[#EBDDCB] bg-[#FFFCF6] shadow-[0_18px_70px_rgba(15,23,42,0.04)] md:rounded-[2rem]">
        <section className="border-b border-[#EBDDCB] bg-[#FFF3E7] px-5 pb-6 pt-3 text-center md:grid md:grid-cols-[15rem_1fr_18rem] md:items-center md:gap-8 md:px-12 md:py-0 md:text-left lg:grid-cols-[18rem_1fr_20rem]">
          <div className="flex justify-center md:block">
            <Image
              src="/carrots/carrot-pointing.png"
              alt="Happy carrot pointing to the quote button"
              width={566}
              height={544}
              className="h-[9.2rem] w-auto object-contain object-bottom md:h-[14rem] lg:h-[17rem]"
            />
          </div>

          <div className="md:py-9">
            <h2 className="text-[clamp(1.55rem,6.2vw,2rem)] font-black leading-[1.12] md:text-[2rem]">
              Ready to move?
              <br />
              Get your <span className="text-[#FF7900]">free quote</span> in seconds.
            </h2>
            <div className="mt-5 grid grid-cols-3 gap-2 md:flex md:items-center md:gap-8">
              {trustItems.map((item) => (
                <div key={item.title} className="text-center md:flex md:items-center md:gap-3 md:text-left">
                  <div className="mx-auto h-7 w-7 text-[#FF7900] md:mx-0">{item.icon}</div>
                  <p className="mt-2 text-[0.73rem] font-black leading-4 md:mt-0 md:text-[0.92rem]">{item.title}</p>
                </div>
              ))}
            </div>
          </div>

          <a
          href="/#contact"
            data-quote-trigger
            className="mt-5 inline-flex h-[3.35rem] w-full items-center justify-center gap-4 rounded-[0.95rem] bg-[#FF7900] px-6 text-[1rem] font-black text-white shadow-[0_16px_34px_rgba(255,121,0,0.24)] transition hover:bg-[#f06f00] md:mt-0 md:w-auto md:rounded-[1rem]"
          >
            <span>Get My Free Quote</span>
            <span className="text-[1.5rem] leading-none" aria-hidden="true">
              →
            </span>
          </a>
        </section>

        <section className="px-5 py-7 md:px-12 md:py-16">
          <div className="md:hidden">
            <div className="grid grid-cols-[7.2rem_1fr] items-center gap-4">
              <WortelLogo />
              <p className="text-[0.85rem] font-medium leading-6">
                Making moving simple, stress-free and affordable across Cape Town &amp; surrounding areas.
              </p>
            </div>
            <SocialRow />

            <div className="mt-7 divide-y divide-[#E6D8C8] border-y border-[#E6D8C8]">
              {[...footerLinks, { title: "Contact Us", links: contactItems.map((item) => item.title) }].map((group) => (
                <details key={group.title} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[0.88rem] font-black uppercase">
                    {group.title}
                    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 transition group-open:rotate-180" aria-hidden="true">
                      <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <div className="space-y-3 pb-4 text-[0.9rem] font-medium">
                    {group.links.map((link, linkIndex) => (
                      <a key={`${group.title}-${link}-${linkIndex}`} href={getFooterHref(link)} className="block hover:text-[#FF7900]">
                        {link}
                      </a>
                    ))}
                  </div>
                </details>
              ))}
            </div>

            <div className="mt-7 text-center">
              <p className="text-[0.82rem] font-medium">&copy; 2024 Wortel Movers. All rights reserved.</p>
              <a href="/admin" className="mt-2 inline-block text-[0.78rem] font-black text-[#8A93A3] transition hover:text-[#FF7900]">
                Admin
              </a>
              <p className="mt-3 flex items-center justify-center gap-2 text-[0.9rem] font-medium">
                <Image src="/favicon_io/apple-touch-icon.png" alt="" width={22} height={22} className="h-5 w-5" />
                Moving with care. Delivered with a smile.
              </p>
              <div className="mt-6 flex justify-center">
                <PaymentRow />
              </div>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="grid grid-cols-[1.25fr_0.85fr_0.85fr_0.9fr_1.5fr] gap-10">
              <div>
                <WortelLogo />
                <p className="mt-8 max-w-[14rem] text-[0.95rem] font-medium leading-7">
                  Making moving simple, stress-free and affordable across Cape Town &amp; surrounding areas.
                </p>
                <SocialRow />
              </div>

              {footerLinks.map((group) => (
                <div key={group.title}>
                  <h3 className="text-[0.88rem] font-black uppercase">{group.title}</h3>
                  <nav className="mt-8 space-y-6 border-r border-[#E6D8C8] pr-8">
                    {group.links.map((link) => (
                      <a key={link} href={getFooterHref(link)} className="block text-[0.95rem] font-medium hover:text-[#FF7900]">
                        {link}
                      </a>
                    ))}
                  </nav>
                </div>
              ))}

              <div>
                <h3 className="text-[0.88rem] font-black uppercase">Contact Us</h3>
                <div className="mt-8 space-y-6">
                  {contactItems.map((item) => (
                    <div key={`${item.title}-${item.description}`} className="grid min-w-0 grid-cols-[3.2rem_minmax(0,1fr)] gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-[0.75rem] border border-[#FFB46E] text-[#FF7900]">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="break-words text-[0.95rem] font-black leading-5">{item.title}</p>
                        {item.description ? <p className="mt-1 break-words text-[0.85rem] font-medium leading-5">{item.description}</p> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-16 flex items-center justify-between border-t border-[#E6D8C8] pt-9">
              <p className="text-[0.85rem] font-medium">
                &copy; 2024 Wortel Movers. All rights reserved.
                <a href="/admin" className="ml-4 font-black text-[#8A93A3] transition hover:text-[#FF7900]">
                  Admin
                </a>
              </p>
              <p className="flex items-center gap-3 text-[0.95rem] font-medium">
                <Image src="/favicon_io/apple-touch-icon.png" alt="" width={28} height={28} className="h-7 w-7" />
                Moving with care. Delivered with a smile.
              </p>
              <PaymentRow />
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
}
