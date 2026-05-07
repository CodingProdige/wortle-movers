import FeatureCard from "@/components/FeatureCard";
import LandingHeader from "@/components/LandingHeader";

const iconClass = "h-[54px] w-[54px]";

const features = [
  {
    title: "Quick & Easy",
    description: "Get a quote in 30 seconds",
    icon: (
      <svg className={iconClass} viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <circle cx="27" cy="27" r="24" stroke="currentColor" strokeWidth="4" />
        <path d="M27 13.5V28.5L38 35" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Reliable",
    description: "Punctual, professional & careful",
    icon: (
      <svg className={iconClass} viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <path
          d="M27 4.5C32.8 9.6 39.6 12 46.5 12V26.4C46.5 38 38.5 47.4 27 51C15.5 47.4 7.5 38 7.5 26.4V12C14.4 12 21.2 9.6 27 4.5Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M18 27L24.2 33.2L37 20.5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Friendly Team",
    description: "We make moving stress-free",
    icon: (
      <svg className={iconClass} viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <circle cx="27" cy="27" r="24" stroke="currentColor" strokeWidth="4" />
        <path d="M18 22.5H18.1" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <path d="M36 22.5H36.1" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <path d="M18.5 33.5C21 37.2 23.8 39 27 39C30.2 39 33 37.2 35.5 33.5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Transparent Pricing",
    description: "No hidden fees. What you see is what you pay.",
    icon: (
      <svg className={iconClass} viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <path
          d="M7.5 27L27 7.5H45.5V26L26 45.5L7.5 27Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M38 17.5H38.1" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FFF3E1] text-[#071226]">
      <section className="relative min-h-[760px] overflow-hidden bg-[#87D7F5] md:h-[85vh] md:min-h-[720px]">
        <div className="absolute inset-0 bg-[url('/backgrounds/primary-wortel-banner.png')] bg-cover bg-top" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_43%,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.44)_20%,rgba(255,255,255,0.05)_44%,rgba(255,255,255,0)_70%)]" />
        <LandingHeader />

        <div className="relative z-10 mx-auto flex h-full min-h-[760px] max-w-[720px] flex-col items-center justify-center px-5 pb-16 pt-36 text-center md:min-h-[720px] md:pb-24 md:pt-28">
          <h1 className="text-[76px] font-black leading-[0.84] tracking-normal text-[#071226] sm:text-[112px] lg:text-[150px]">
            Get
            <br />
            moving<span className="text-[#FF7900]">!</span>
          </h1>
          <p className="mt-8 max-w-[560px] text-[24px] font-black leading-[1.35] text-[#071226] sm:text-[28px]">
            Fast. Friendly. Reliable movers in Cape Town &amp; Paarl.
          </p>

          <button className="mt-7 inline-flex h-[72px] w-full max-w-[490px] items-center justify-center gap-7 rounded-full bg-[#FF7900] px-8 text-[22px] font-black text-white shadow-[0_18px_38px_rgba(255,121,0,0.28)] transition hover:bg-[#f06f00] sm:h-[82px] sm:text-[28px]">
            <span>Get Your Instant Quote</span>
            <span className="text-[40px] leading-none" aria-hidden="true">
              →
            </span>
          </button>
          <p className="mt-5 text-[17px] font-extrabold leading-6 text-[#071226]">No calls. No waiting. Just move.</p>
        </div>
      </section>

      <section className="bg-[#FFF3E1] px-5 py-8 sm:px-8 lg:px-[52px] lg:py-[32px]">
        <div className="mx-auto grid max-w-[1180px] gap-8 sm:grid-cols-2 xl:grid-cols-4 xl:gap-[58px]">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
