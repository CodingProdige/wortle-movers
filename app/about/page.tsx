import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "About Us | Wortel Movers",
  description: "Meet Wortel Movers, the friendly Cape Town and Paarl moving team built around simple, careful, on-time moves.",
};

const iconClass = "h-full w-full";

const values = [
  {
    title: "Reliable",
    description: "You can count on us to show up and get it done.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={iconClass} aria-hidden="true">
        <path
          d="M27 5.5C32.7 10.4 39.1 12.7 45.5 12.7V26.7C45.5 38 37.8 47 27 50.5C16.2 47 8.5 38 8.5 26.7V12.7C14.9 12.7 21.3 10.4 27 5.5Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M18.5 27L24.4 32.9L36.5 21" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Care",
    description: "Your belongings are treated like our own.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={iconClass} aria-hidden="true">
        <path
          d="M27 45.5S8.5 34.9 8.5 20.5C8.5 13.6 13.6 8.8 20 8.8C23.6 8.8 26 10.5 27 13C28 10.5 30.4 8.8 34 8.8C40.4 8.8 45.5 13.6 45.5 20.5C45.5 34.9 27 45.5 27 45.5Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "On Time",
    description: "We respect your time and always stay on schedule.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={iconClass} aria-hidden="true">
        <circle cx="27" cy="27" r="22.5" stroke="currentColor" strokeWidth="4" />
        <path d="M27 14.5V28.5L37 34.5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Friendly",
    description: "We bring good energy and great service.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={iconClass} aria-hidden="true">
        <circle cx="27" cy="15" r="8" stroke="currentColor" strokeWidth="4" />
        <path d="M12 45C12 35.6 18.7 29.5 27 29.5C35.3 29.5 42 35.6 42 45" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
];

const stats = [
  { title: "150+", description: "Moves Completed", icon: values[3].icon },
  {
    title: "5.0",
    description: "Average Rating",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={iconClass} aria-hidden="true">
        <path d="M27 6L33.1 19.4L47.7 21.1L36.9 31L39.8 45.4L27 38.1L14.2 45.4L17.1 31L6.3 21.1L20.9 19.4L27 6Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "98%",
    description: "Customer Satisfaction",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={iconClass} aria-hidden="true">
        <circle cx="27" cy="27" r="22.5" stroke="currentColor" strokeWidth="4" />
        <path d="M18 22H18.1" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <path d="M36 22H36.1" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <path d="M18 34C20.7 37.5 23.7 39.2 27 39.2C30.3 39.2 33.3 37.5 36 34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Cape Town",
    description: "& Surrounding Areas",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" className={iconClass} aria-hidden="true">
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

const testimonials = [
  {
    quote: "Wortel Movers made our move so easy! The team was on time, professional, and super careful with our furniture.",
    name: "Sarah J.",
    location: "Plumstead",
  },
  {
    quote: "Best moving experience we've ever had. Friendly team, quick service, and zero stress.",
    name: "Liam M.",
    location: "Durbanville",
  },
  {
    quote: "They treated our things like their own. Highly recommend Wortel Movers!",
    name: "Priya D.",
    location: "Bellville",
  },
  {
    quote: "Affordable, reliable, and actually care about their customers. 5 stars!",
    name: "Daniel K.",
    location: "Cape Town",
  },
];

export default function AboutPage() {
  return (
    <main className="bg-[#FFFBF5] px-[clamp(1rem,5vw,1.5rem)] pb-10 pt-[8.8rem] text-[#071226] md:px-6 md:pb-16 md:pt-[7.4rem]">
      <div className="mx-auto max-w-[1240px] overflow-hidden rounded-[1.6rem] border border-[#EBDDCB] bg-[#FFFCF6] shadow-[0_18px_70px_rgba(15,23,42,0.04)] md:rounded-[2rem]">
        <section className="relative overflow-hidden px-5 pb-4 md:min-h-[27rem] md:px-0 md:pb-0">
          <div className="relative z-10 py-2 md:max-w-[43rem] md:px-12 md:py-12 lg:px-16">
            <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900] md:text-[0.95rem]">About us</p>
            <h1 className="mt-3 max-w-[23rem] text-[clamp(2rem,8.4vw,2.6rem)] font-black leading-[1.03] md:text-[clamp(3rem,4.5vw,4.1rem)]">
              Moving made simple, with people who care<span className="text-[#FF7900]">.</span>
            </h1>
            <p className="mt-4 max-w-[28rem] text-[0.94rem] font-medium leading-6 md:text-[1.05rem] md:leading-7">
              Wortel Movers was built to take the stress out of moving. We're a local team that shows up on time, treats your belongings with care, and gets the job done right.
            </p>
            <p className="mt-4 flex items-center gap-2 text-[0.9rem] font-medium md:text-[1rem]">
              <span className="text-[1.3rem] font-black text-[#FF7900]">⌖</span>
              Proudly serving Cape Town &amp; Paarl
            </p>
            <a
              href="/#contact"
              data-quote-trigger
              className="mt-5 inline-flex h-12 items-center justify-center gap-3 rounded-[0.65rem] bg-[#FF7900] px-5 text-[0.92rem] font-black text-white shadow-[0_14px_30px_rgba(255,121,0,0.22)] transition hover:bg-[#f06f00] md:h-12 md:px-6"
            >
              <span>Get Instant Quote</span>
              <span className="text-[1.35rem] leading-none" aria-hidden="true">
                →
              </span>
            </a>
          </div>

          <div className="relative mt-4 overflow-hidden rounded-[1.15rem] md:absolute md:inset-y-0 md:right-0 md:mt-0 md:w-[72%] md:rounded-none">
            <Image
              src="/carrots/carrot-in-cape-town.png"
              alt="Wortel mover with a moving truck in Cape Town"
              width={1760}
              height={864}
              priority
              className="h-full min-h-[13.2rem] w-full object-cover object-center md:min-h-[27rem]"
            />
            <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#FFFCF6_0%,rgba(255,252,246,0.98)_16%,rgba(255,252,246,0.78)_31%,rgba(255,252,246,0.34)_47%,rgba(255,252,246,0)_64%)] md:block" />
            <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(255,252,246,0.92)_0%,rgba(255,252,246,0)_24%,rgba(255,252,246,0)_76%,rgba(255,252,246,0.18)_100%)] md:block" />
          </div>
        </section>

        <section className="grid gap-4 px-5 py-4 md:grid-cols-[0.78fr_1.35fr_0.88fr] md:px-8 md:py-6 lg:px-10">
          <article className="rounded-[1rem] bg-[#FFF3E7] p-5 md:rounded-[1.15rem] md:p-7">
            <p className="flex items-center gap-2 text-[0.75rem] font-black uppercase tracking-[0.14em] text-[#FF7900]">
              <span className="text-[1.2rem]">◎</span>
              Our mission
            </p>
            <h2 className="mt-3 text-[1.45rem] font-black leading-[1.12] md:text-[1.65rem]">
              To make every move simple, stress-free, and affordable.
            </h2>
            <p className="mt-4 text-[0.92rem] font-medium leading-6">
              Whether you're moving across the street or across the city, our mission is to deliver a smooth experience you can rely on.
            </p>
          </article>

          <article className="rounded-[1rem] bg-[#FFF3E7] p-5 md:rounded-[1.15rem] md:p-7">
            <p className="text-[0.75rem] font-black uppercase tracking-[0.14em] text-[#FF7900]">Our values</p>
            <div className="mt-5 grid grid-cols-2 gap-y-6 divide-x-0 md:grid-cols-4 md:divide-x md:divide-[#E6D8C8]">
              {values.map((value) => (
                <div key={value.title} className="px-2 text-center">
                  <div className="mx-auto h-10 w-10 text-[#FF7900] md:h-12 md:w-12">{value.icon}</div>
                  <h3 className="mt-3 text-[0.95rem] font-black md:text-[1rem]">{value.title}</h3>
                  <p className="mx-auto mt-2 max-w-[8rem] text-[0.78rem] font-medium leading-5 md:text-[0.84rem]">{value.description}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[1rem] bg-[#061D31] p-5 text-white md:rounded-[1.15rem] md:p-7">
            <p className="text-[0.75rem] font-black uppercase tracking-[0.14em] text-[#FF7900]">Built on trust</p>
            <div className="mt-5 grid grid-cols-4 gap-0 md:grid-cols-2 md:divide-x-0 md:divide-y md:divide-[#315064]">
              {stats.map((stat, index) => (
                <div key={stat.title} className={`px-2 py-2 text-center md:text-left ${index % 2 === 1 ? "border-l border-[#315064] md:border-l-0" : ""}`}>
                  <div className="mx-auto h-7 w-7 text-[#FF7900] md:mx-0 md:h-9 md:w-9">{stat.icon}</div>
                  <h3 className="mt-2 text-[0.78rem] font-black leading-tight md:text-[1.3rem]">{stat.title}</h3>
                  <p className="mt-1 text-[0.58rem] font-medium leading-3 md:text-[0.78rem] md:leading-4">{stat.description}</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="mx-5 mb-5 rounded-[1rem] bg-[#FFF3E7] p-5 md:mx-8 md:mb-8 md:rounded-[1.15rem] md:p-7 lg:mx-10">
          <div className="md:grid md:grid-cols-[0.58fr_2.15fr] md:gap-7">
            <div>
              <p className="text-[0.75rem] font-black uppercase tracking-[0.14em] text-[#FF7900]">What our customers say</p>
              <h2 className="mt-3 text-[1.45rem] font-black leading-tight md:text-[1.65rem]">Real stories from real people.</h2>
            </div>

            <div className="mt-5 grid gap-4 md:mt-0 md:grid-cols-3 xl:grid-cols-4">
              {testimonials.map((testimonial, index) => (
                <article key={testimonial.name} className={`${index > 0 ? "hidden md:block" : ""} ${index === 3 ? "md:hidden xl:block" : ""} rounded-[0.8rem] border border-[#EBDDCB] bg-[#FFFCF6] p-4`}>
                  <div className="text-[0.85rem] tracking-[0.18em] text-[#FF7900]">★★★★★</div>
                  <p className="mt-3 text-[0.8rem] font-medium leading-5">"{testimonial.quote}"</p>
                  <p className="mt-3 text-[0.78rem] font-black">- {testimonial.name}</p>
                  <p className="text-[0.72rem] font-medium">{testimonial.location}</p>
                </article>
              ))}
            </div>
          </div>

        </section>
      </div>
    </main>
  );
}
