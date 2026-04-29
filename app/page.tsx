import Image from "next/image";
import ContactForm from "./components/ContactForm";
import FaqSection from "./components/FaqSection";
import FeatureCard from "./components/FeatureCard";

const iconClass = "h-full w-full";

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

const howItWorks = [
  {
    step: "1",
    title: "Get a quote",
    description: "Tell us where you're moving and get an instant price.",
    image: "/carrots/carrot-pointing.png",
    imageAlt: "Carrot pointing at an instant quote form",
  },
  {
    step: "2",
    title: "Book online",
    description: "Choose a date and time that works for you.",
    image: "/carrots/callendar-and-boxes.png",
    imageAlt: "Moving calendar with boxes",
  },
  {
    step: "3",
    title: "We move you",
    description: "Sit back and relax. We've got this!",
    image: "/carrots/carrot-and-truck.png",
    imageAlt: "Carrot mover standing beside a Wortel Movers truck",
  },
];

const services = [
  {
    id: "house-moves",
    title: "House Moving",
    description: "From small apartments to large homes, we move you safely and efficiently.",
    image: "/carrots/carrot-and-truck.png",
    imageAlt: "Wortel Movers truck with carrot mover",
    note: "Packing & unpacking Optional",
  },
  {
    id: "office-moves",
    title: "Office Moving",
    description: "Minimize downtime. We relocate your office quickly and professionally.",
    image: "/carrots/office-setup.png",
    imageAlt: "Office desk and moving boxes",
    note: "Weekend & after-hours moves",
  },
  {
    id: "storage-moves",
    title: "Storage Moves",
    description: "Moving into or out of storage? We handle collection and delivery between homes and storage units with ease.",
    image: "/carrots/storage-space.png",
    imageAlt: "Storage unit with moving boxes",
    note: "Storage unit pickups & drop-offs",
  },
  {
    id: "furniture-delivery",
    title: "Furniture Delivery",
    description: "Need something delivered? We collect and deliver with care.",
    image: "/carrots/furniture-moving.png",
    imageAlt: "Carrot movers carrying a sofa",
    note: "Same-day delivery available",
  },
];

const pricingPlans = [
  {
    title: "Small Move",
    subtitle: "1-2 Bedroom / Apartment",
    price: "R1,250",
    image: "/carrots/small-move.png",
    imageAlt: "Small move chair plant and boxes",
    features: ["2 Movers", "Truck & Fuel", "Up to 2 Hours", "Basic Insurance"],
  },
  {
    title: "Medium Move",
    subtitle: "2-3 Bedroom / Home",
    price: "R1,750",
    image: "/carrots/medium-move.png",
    imageAlt: "Medium move sofa lamp plant and boxes",
    features: ["3 Movers", "Truck & Fuel", "Up to 4 Hours", "Basic Insurance"],
    popular: true,
  },
  {
    title: "Large Move",
    subtitle: "4+ Bedroom / Large Home",
    price: "R2,450",
    image: "/carrots/large-move.png",
    imageAlt: "Large move appliance plants and boxes",
    features: ["4 Movers", "Truck & Fuel", "Up to 6 Hours", "Basic Insurance"],
  },
];

const assurances = [
  {
    title: "Fully Insured",
    description: "Your belongings are in safe hands.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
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
    title: "On-Time Guarantee",
    description: "We show up on time, every time.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <circle cx="27" cy="27" r="22.5" stroke="currentColor" strokeWidth="4" />
        <path d="M27 14.5V28.5L37 34.5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Friendly Team",
    description: "Our movers are trained, careful & respectful.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="7" stroke="currentColor" strokeWidth="4" />
        <circle cx="37" cy="22" r="6" stroke="currentColor" strokeWidth="4" />
        <path d="M8 45C8 36.7 13.4 31.5 20 31.5C26.6 31.5 32 36.7 32 45" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="M30.5 34.5C32.2 33.4 34.4 32.8 37 32.8C42.5 32.8 47 37.2 47 44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Local Experts",
    description: "Proudly serving Cape Town & Paarl.",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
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

const pricingIncludes = [
  assurances[0],
  assurances[1],
  assurances[2],
  {
    title: "No Hidden Fees",
    description: "What you see is what you pay.",
    icon: features[3].icon,
  },
];

const contactMethods = [
  {
    title: "Call Us",
    value: "082 722 3783",
    description: "Mon - Sun: 7am - 8pm",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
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
    title: "WhatsApp Us",
    value: "082 722 3783",
    description: "Quick replies on WhatsApp",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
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
    title: "Email Us",
    value: "hello@wortelmovers.com",
    description: "We'll get back to you",
    icon: (
      <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <rect x="8" y="13" width="38" height="28" rx="4" stroke="currentColor" strokeWidth="4" />
        <path d="M10.5 16L27 29L43.5 16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Our Base",
    value: "Cape Town, South Africa",
    description: "Proudly serving Cape Town & Surrounding Areas",
    icon: assurances[3].icon,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FFF3E1] text-[#071226]">
      <section className="relative min-h-[clamp(34.5rem,132vw,37.25rem)] overflow-hidden bg-[#87D7F5] md:h-[85vh] md:min-h-[720px]">
        <div className="absolute inset-0 bg-[url('/backgrounds/primary-wortel-banner.png')] bg-cover bg-[position:61%_top] md:bg-top" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_34%_41%,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.72)_31%,rgba(255,255,255,0.2)_57%,rgba(255,255,255,0)_79%)] md:bg-[radial-gradient(circle_at_50%_43%,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.68)_24%,rgba(255,255,255,0.18)_52%,rgba(255,255,255,0)_74%)]" />
        <div className="absolute inset-x-0 top-0 h-[240px] bg-[linear-gradient(180deg,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0.38)_54%,rgba(255,255,255,0)_100%)] md:h-[180px] md:bg-[linear-gradient(180deg,rgba(255,255,255,0.56)_0%,rgba(255,255,255,0.28)_54%,rgba(255,255,255,0)_100%)]" />
        <div className="absolute left-[clamp(1.8rem,7.6vw,2.65rem)] top-[clamp(12.1rem,45vw,13.3rem)] z-10 flex w-[min(24rem,calc(100%-3.6rem))] flex-col items-start text-left md:relative md:left-auto md:top-auto md:mx-auto md:h-full md:min-h-[720px] md:w-auto md:max-w-[690px] md:items-center md:justify-center md:px-5 md:pb-24 md:pt-28 md:text-center">
          <h1 className="text-[clamp(3.72rem,15.6vw,4.78rem)] font-black leading-[0.84] tracking-normal text-[#071226] sm:text-[112px] lg:text-[148px]">
            Get
            <br />
            moving<span className="text-[#FF7900]">!</span>
          </h1>
          <p className="mt-[clamp(0.85rem,3.5vw,1.2rem)] max-w-[22rem] text-[clamp(1.05rem,4.25vw,1.34rem)] font-black leading-[1.32] text-[#071226] sm:max-w-[540px] sm:text-[27px]">
            Fast. Friendly. Reliable movers in Cape Town &amp; Paarl.
          </p>

          <button className="mt-[clamp(1.05rem,4.3vw,1.45rem)] inline-flex h-[clamp(3.05rem,12vw,3.85rem)] w-full max-w-[22rem] items-center justify-center gap-[clamp(0.75rem,3.4vw,1.25rem)] rounded-full bg-[#FF7900] px-[clamp(1rem,4.3vw,1.5rem)] text-[clamp(0.95rem,3.9vw,1.18rem)] font-black text-white shadow-[0_18px_38px_rgba(255,121,0,0.28)] transition hover:bg-[#f06f00] sm:h-[80px] sm:max-w-[490px] sm:text-[27px]">
            <span>Get Your Instant Quote</span>
            <span className="text-[clamp(1.45rem,6vw,2rem)] leading-none" aria-hidden="true">
              →
            </span>
          </button>
          <p className="mt-[clamp(0.7rem,3vw,1rem)] w-full max-w-[22rem] text-center text-[clamp(0.82rem,3.5vw,1rem)] font-extrabold leading-snug text-[#071226] sm:max-w-none">
            No calls. No waiting. Just move.
          </p>
        </div>
      </section>

      <section className="relative z-20 -mt-[clamp(1.9rem,7vw,2.35rem)] px-[clamp(1.35rem,6vw,1.75rem)] pb-[clamp(2rem,8vw,2.5rem)] sm:px-8 md:mt-0 md:bg-[#FFF3E1] md:px-[52px] md:py-[30px]">
        <div className="mx-auto grid max-w-[1180px] grid-cols-4 gap-0 rounded-[clamp(1.45rem,6vw,2rem)] bg-white/90 px-[clamp(0.45rem,2vw,0.75rem)] py-[clamp(1.6rem,6.4vw,2.2rem)] shadow-[0_28px_70px_rgba(15,23,42,0.12)] backdrop-blur-sm md:grid-cols-2 md:gap-8 md:rounded-none md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-0 xl:grid-cols-4 xl:gap-[56px]">
          {features.map((feature) => (
            <div key={feature.title} className="border-r border-[#E7DDCF] last:border-r-0 md:border-r-0">
              <FeatureCard title={feature.title} description={feature.description} icon={feature.icon} />
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-6 px-[clamp(1rem,5vw,1.5rem)] pb-14 pt-3 md:px-6 md:pb-20 md:pt-8">
        <div className="mx-auto max-w-[1240px] rounded-[1.6rem] border border-[#EBDDCB] bg-[#FFFCF6] px-[clamp(1.1rem,5vw,1.6rem)] py-9 shadow-[0_18px_70px_rgba(15,23,42,0.04)] md:rounded-[2rem] md:px-11 md:py-16 lg:px-16">
          <div className="text-center">
            <p className="text-[0.8rem] font-black uppercase tracking-[0.24em] text-[#FF7900] md:text-[1rem]">How it works</p>
            <h2 className="mt-3 text-[clamp(2rem,8.2vw,2.55rem)] font-black leading-[0.98] text-[#071226] md:mt-5 md:text-[clamp(3rem,5vw,4.25rem)]">
              Moving made simple<span className="text-[#FF7900]">.</span>
            </h2>
            <p className="mt-4 text-[0.95rem] font-medium leading-6 text-[#071226] md:text-[1.2rem]">
              Three easy steps to a stress-free move.
            </p>
          </div>

          <div className="mt-7 space-y-3.5 lg:mt-16 lg:grid lg:grid-cols-3 lg:gap-8 lg:space-y-0">
            {howItWorks.map((item, index) => (
              <article
                key={item.step}
                className="relative rounded-[1.35rem] bg-white px-4 py-4 shadow-[0_12px_34px_rgba(15,23,42,0.08)] lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none"
              >
                {index < howItWorks.length - 1 ? (
                  <div className="absolute left-[78%] top-[6.4rem] hidden w-[36%] border-t-[0.4rem] border-dotted border-[#D9D0C3] lg:block" />
                ) : null}
                {index < howItWorks.length - 1 ? (
                  <div className="absolute left-[2.3rem] top-[6.25rem] h-[3.3rem] border-l-[0.35rem] border-dotted border-[#D9D0C3] lg:hidden" />
                ) : null}

                <span className="absolute -left-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#FF7900] text-[1rem] font-black text-white lg:left-2 lg:top-3 lg:h-12 lg:w-12 lg:text-[1.55rem]">
                  {item.step}
                </span>

                <div className="grid grid-cols-[7.2rem_1fr] items-center gap-4 lg:block">
                  <div className="relative flex aspect-square items-center justify-center overflow-visible rounded-full bg-[#FFF3E7] lg:mx-auto lg:h-[15.5rem] lg:w-[15.5rem]">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      width={566}
                      height={544}
                      className="h-[112%] w-[112%] object-contain lg:h-[106%] lg:w-[106%]"
                    />
                  </div>
                  <div className="lg:mt-8">
                    <h3 className="text-[1.08rem] font-black leading-tight text-[#071226] lg:text-[2rem]">{item.title}</h3>
                    <p className="mt-2 max-w-[15rem] text-[0.9rem] font-medium leading-6 text-[#071226] lg:mx-auto lg:mt-3 lg:text-[1.15rem] lg:leading-7">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 rounded-[1.35rem] bg-[#FFF3E7] px-5 py-5 lg:mt-16 lg:rounded-[1.5rem] lg:px-9 lg:py-8">
            <div className="grid grid-cols-2 gap-y-5 divide-x-0 divide-y divide-[#E6D8C8] lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-y-0">
              {assurances.map((item, index) => (
                <div
                  key={item.title}
                  className={`flex gap-3 text-left text-[#071226] lg:px-7 ${index % 2 === 1 ? "pl-4 lg:pl-7" : "pr-4 lg:pr-7"} ${index > 1 ? "pt-5 lg:pt-0" : "pb-5 lg:pb-0"}`}
                >
                  <div className="h-9 w-9 shrink-0 text-[#FF7900] lg:h-12 lg:w-12">{item.icon}</div>
                  <div>
                    <h3 className="text-[0.88rem] font-black leading-5 md:text-[1.05rem]">{item.title}</h3>
                    <p className="mt-1 text-[0.78rem] font-medium leading-5 md:text-[0.95rem]">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-6 px-[clamp(1rem,5vw,1.5rem)] pb-14 pt-0 md:px-6 md:pb-20">
        <div className="mx-auto max-w-[1240px] rounded-[1.6rem] border border-[#EBDDCB] bg-[#FFFCF6] px-[clamp(1.1rem,5vw,1.6rem)] py-9 shadow-[0_18px_70px_rgba(15,23,42,0.04)] md:rounded-[2rem] md:px-7 md:py-14 lg:px-9">
          <div className="text-center">
            <p className="text-[0.8rem] font-black uppercase tracking-[0.24em] text-[#FF7900] md:text-[1rem]">Our services</p>
            <h2 className="mx-auto mt-3 max-w-[24rem] text-[clamp(1.9rem,7.7vw,2.42rem)] font-black leading-[1.02] text-[#071226] md:mt-5 md:max-w-[44rem] md:text-[clamp(3rem,4.6vw,4rem)]">
              Moving solutions for every need<span className="text-[#FF7900]">.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[23rem] text-[0.92rem] font-medium leading-6 text-[#071226] md:mt-5 md:max-w-[34rem] md:text-[1.12rem] md:leading-8">
              Reliable, professional &amp; stress-free moving services tailored for you.
            </p>
          </div>

          <div className="mt-7 space-y-3.5 lg:mt-12 lg:grid lg:grid-cols-4 lg:gap-5 lg:space-y-0">
            {services.map((service) => (
              <article
                id={service.id}
                key={service.title}
                className="group relative scroll-mt-24 rounded-[1.35rem] bg-white px-3 py-3 shadow-[0_12px_34px_rgba(15,23,42,0.08)] lg:flex lg:min-h-[32rem] lg:flex-col lg:rounded-[1.35rem] lg:border lg:border-[#EBDDCB] lg:bg-[#FFFCF6] lg:p-5 lg:text-center lg:shadow-none"
              >
                <div className="grid grid-cols-[7rem_1fr] items-center gap-3 lg:block">
                  <div className="relative flex aspect-[1.15/0.9] items-center justify-center overflow-hidden rounded-[1rem] bg-[#FFF3E7] lg:mx-auto lg:aspect-[1.16/0.86] lg:w-full lg:rounded-[1rem] lg:bg-transparent">
                    <Image
                      src={service.image}
                      alt={service.imageAlt}
                      width={566}
                      height={544}
                      className="h-full w-full object-contain transition lg:h-[105%] lg:w-[105%] lg:group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="lg:mt-7">
                    <h3 className="text-[1.02rem] font-black leading-tight text-[#071226] lg:text-[1.55rem]">{service.title}</h3>
                    <p className="mt-2 text-[0.84rem] font-medium leading-5 text-[#071226] lg:mx-auto lg:mt-5 lg:max-w-[13.5rem] lg:text-[1rem] lg:leading-7">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="mt-auto hidden rounded-[1rem] bg-[#FFF3E7] px-4 py-4 text-left lg:flex lg:items-center lg:gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#FF7900] text-[#FF7900]">
                    <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
                      <path d="M5 10.5L8.5 14L15 6.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="text-[0.9rem] font-black leading-5 text-[#071226]">{service.note}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 hidden items-center justify-between rounded-[1.35rem] bg-[#FFF3E7] px-8 py-7 lg:flex">
            <div className="flex items-center gap-5 text-left text-[#071226]">
              <div className="h-12 w-12 shrink-0 text-[#FF7900]">{assurances[0].icon}</div>
              <div>
                <h3 className="text-[1.2rem] font-black leading-6">Fully Insured &amp; On-Time Guarantee</h3>
                <p className="mt-1 text-[0.98rem] font-medium">Your belongings are in safe hands. We show up on time, every time.</p>
              </div>
            </div>
            <button className="inline-flex h-14 min-w-[20rem] items-center justify-center gap-8 rounded-full bg-[#FF7900] px-8 text-[1rem] font-black text-white shadow-[0_16px_34px_rgba(255,121,0,0.24)] transition hover:bg-[#f06f00]">
              <span>Get Your Instant Quote</span>
              <span className="text-[1.8rem] leading-none" aria-hidden="true">
                →
              </span>
            </button>
          </div>

          <div className="mt-4 rounded-[1.25rem] bg-[#FFF3E7] px-5 py-5 lg:hidden">
            <div className="flex items-start gap-4 text-left text-[#071226]">
              <div className="h-10 w-10 shrink-0 text-[#FF7900]">{assurances[0].icon}</div>
              <div>
                <h3 className="text-[1.05rem] font-black leading-6">Fully Insured &amp; On-Time Guarantee</h3>
                <p className="mt-1 text-[0.9rem] font-medium leading-6">
                  Your belongings are in safe hands. We show up on time, every time.
                </p>
              </div>
            </div>

            <button className="mt-5 inline-flex h-[3.35rem] w-full items-center justify-center gap-8 rounded-full bg-[#FF7900] px-6 text-[0.98rem] font-black text-white shadow-[0_16px_34px_rgba(255,121,0,0.24)] transition hover:bg-[#f06f00]">
              <span>Get Your Instant Quote</span>
              <span className="text-[1.6rem] leading-none" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-6 px-[clamp(1rem,5vw,1.5rem)] pb-14 pt-0 md:px-6 md:pb-20">
        <div className="mx-auto max-w-[1240px] rounded-[1.6rem] border border-[#EBDDCB] bg-[#FFFCF6] px-[clamp(1.1rem,5vw,1.6rem)] py-9 shadow-[0_18px_70px_rgba(15,23,42,0.04)] md:rounded-[2rem] md:px-11 md:py-14 lg:px-14">
          <div className="text-center">
            <p className="text-[0.8rem] font-black uppercase tracking-[0.24em] text-[#FF7900] md:text-[1rem]">Pricing</p>
            <h2 className="mx-auto mt-3 max-w-[24rem] text-[clamp(1.9rem,7.7vw,2.42rem)] font-black leading-[1.02] text-[#071226] md:mt-4 md:max-w-[50rem] md:text-[clamp(3rem,5vw,4.2rem)]">
              Simple. Transparent. Fair<span className="text-[#FF7900]">.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[24rem] text-[0.92rem] font-medium leading-6 text-[#071226] md:mt-4 md:text-[1.12rem] md:leading-7">
              Upfront, fixed prices. No surprises.
              <br />
              What you see is what you pay.
            </p>
          </div>

          <div className="mt-7 space-y-3.5 lg:mt-10 lg:grid lg:grid-cols-3 lg:gap-8 lg:space-y-0">
            {pricingPlans.map((plan) => (
              <article
                key={plan.title}
                className={`relative rounded-[1.35rem] bg-white px-3 py-3 shadow-[0_12px_34px_rgba(15,23,42,0.08)] lg:flex lg:min-h-[36rem] lg:flex-col lg:items-center lg:rounded-[1.35rem] lg:border lg:bg-[#FFFCF6] lg:px-7 lg:py-8 lg:text-center lg:shadow-none ${
                  plan.popular ? "border border-[#FF7900] lg:border-[#FF7900]" : "lg:border-[#EBDDCB]"
                }`}
              >
                {plan.popular ? (
                  <div className="absolute left-8 top-0 z-10 -translate-y-1/2 rounded-b-[0.65rem] rounded-t-[0.65rem] bg-[#FF7900] px-4 py-1.5 text-[0.68rem] font-black uppercase tracking-wide text-white lg:left-1/2 lg:-translate-x-1/2 lg:px-6 lg:text-[0.78rem]">
                    Most Popular
                  </div>
                ) : null}

                <div className="grid grid-cols-[7rem_1fr_1.35rem] items-center gap-3 lg:block">
                  <div className="relative flex aspect-[1.18/0.9] items-center justify-center overflow-hidden rounded-[1rem] bg-[#FFF3E7] lg:mx-auto lg:aspect-[1.22/0.82] lg:w-full lg:bg-transparent">
                    <Image
                      src={plan.image}
                      alt={plan.imageAlt}
                      width={421}
                      height={279}
                      className="h-full w-full object-contain lg:h-[105%] lg:w-[105%]"
                    />
                  </div>

                  <div className="lg:mt-6">
                    <h3 className="text-[1.02rem] font-black leading-tight text-[#071226] lg:text-[1.65rem]">{plan.title}</h3>
                    <p className="mt-1 text-[0.78rem] font-medium leading-5 text-[#071226] lg:mt-3 lg:text-[1rem]">{plan.subtitle}</p>
                    <p className="mt-2 text-[0.72rem] font-bold leading-none text-[#FF7900] lg:mt-5 lg:text-[1rem]">from</p>
                    <p className="mt-1 text-[1.55rem] font-black leading-none text-[#FF7900] lg:text-[2.45rem]">{plan.price}</p>
                  </div>

                  <span className="flex h-8 w-8 items-center justify-center text-[#FF7900] lg:hidden" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                      <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>

                <ul className="mt-7 hidden w-full max-w-[15rem] space-y-3 pb-10 text-left lg:block">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-[0.95rem] font-medium text-[#071226]">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#FF7900] text-[#FF7900]">
                        <svg viewBox="0 0 20 20" fill="none" className="h-3 w-3">
                          <path d="M5 10.5L8.5 14L15 6.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button className="mt-auto hidden h-12 w-full items-center justify-center gap-7 rounded-full bg-[#FF7900] px-6 text-[1rem] font-black text-white shadow-[0_16px_34px_rgba(255,121,0,0.24)] transition hover:bg-[#f06f00] lg:inline-flex">
                  <span>Get Instant Quote</span>
                  <span className="text-[1.55rem] leading-none" aria-hidden="true">
                    →
                  </span>
                </button>
              </article>
            ))}
          </div>

          <div className="mt-6 hidden items-center rounded-[1.35rem] bg-[#FFF3E7] px-8 py-5 lg:flex">
            <div className="relative h-[7rem] w-[11rem] shrink-0 overflow-hidden">
              <Image
                src="/carrots/thumbsup-carrot.png"
                alt="Happy carrot giving thumbs up"
                width={1536}
                height={1024}
                className="absolute -bottom-9 left-0 h-[11rem] w-[11rem] object-contain"
              />
            </div>
            <div className="mr-7 text-[1.15rem] font-black text-[#071226]">All moves include:</div>
            <div className="grid flex-1 grid-cols-4 divide-x divide-[#E6D8C8]">
              {pricingIncludes.map((item) => (
                <div key={item.title} className="flex items-center gap-4 px-7 text-left text-[#071226]">
                  <div className="h-11 w-11 shrink-0 text-[#FF7900]">{item.icon}</div>
                  <h3 className="text-[1rem] font-black leading-5">{item.title}</h3>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-[1.25rem] bg-[#FFF3E7] px-4 py-4 lg:hidden">
            <div className="grid grid-cols-4 divide-x divide-[#E6D8C8]">
              {pricingIncludes.map((item) => (
                <div key={item.title} className="px-2 text-center text-[#071226]">
                  <div className="mx-auto h-8 w-8 text-[#FF7900]">{item.icon}</div>
                  <h3 className="mt-2 text-[0.64rem] font-black leading-tight">{item.title}</h3>
                </div>
              ))}
            </div>
          </div>

          <button className="mt-4 inline-flex h-[3.35rem] w-full items-center justify-center gap-8 rounded-full bg-[#FF7900] px-6 text-[0.98rem] font-black text-white shadow-[0_16px_34px_rgba(255,121,0,0.24)] transition hover:bg-[#f06f00] lg:hidden">
            <span>Get Instant Quote</span>
            <span className="text-[1.6rem] leading-none" aria-hidden="true">
              →
            </span>
          </button>

          <div className="mt-6 text-center text-[#071226] md:mt-8">
            <p className="text-[0.88rem] font-medium md:text-[1rem]">Need something custom? We're happy to help.</p>
            <button className="mt-2 inline-flex items-center gap-3 text-[0.95rem] font-black text-[#FF7900] md:text-[1rem]">
              <span>Let's chat</span>
              <span className="text-[1.4rem] leading-none" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </div>
      </section>

      <FaqSection />

      <section id="contact" className="scroll-mt-6 px-[clamp(1rem,5vw,1.5rem)] pb-14 pt-0 md:px-6 md:pb-20">
        <div className="mx-auto max-w-[1240px] rounded-[1.6rem] border border-[#EBDDCB] bg-[#FFFCF6] px-[clamp(1.1rem,5vw,1.6rem)] py-9 shadow-[0_18px_70px_rgba(15,23,42,0.04)] md:rounded-[2rem] md:px-9 md:py-14 lg:px-9">
          <div className="text-center">
            <p className="text-[0.8rem] font-black uppercase tracking-[0.24em] text-[#FF7900] md:text-[1rem]">Contact us</p>
            <h2 className="mx-auto mt-3 max-w-[24rem] text-[clamp(2rem,8.2vw,2.6rem)] font-black leading-[1.02] text-[#071226] md:mt-4 md:max-w-[42rem] md:text-[clamp(3.15rem,4.7vw,4.15rem)]">
              Let's make your move happen<span className="text-[#FF7900]">.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-[23rem] text-[0.95rem] font-medium leading-6 text-[#071226] md:text-[1.15rem] md:leading-8">
              Have a question or ready to book?
              <br />
              We're here to help.
            </p>
          </div>

          <div className="mt-7 lg:grid lg:grid-cols-[1.35fr_0.9fr] lg:gap-6">
            <div className="rounded-[1.5rem] bg-[#FFF3E7] pt-4 md:px-5 lg:grid lg:grid-cols-[0.9fr_1fr] lg:items-center lg:px-8 lg:py-8">
              <div className="flex justify-center lg:block">
                <Image
                  src="/carrots/carrot-on-the-phone.png"
                  alt="Happy carrot speaking on the phone"
                  width={278}
                  height={508}
                  loading="eager"
                  className="h-[12rem] w-auto object-contain lg:h-[29rem]"
                />
              </div>

              <div className="rounded-[1.35rem] bg-white px-4 py-3 shadow-[0_12px_34px_rgba(15,23,42,0.08)] lg:bg-transparent lg:p-0 lg:shadow-none">
                {contactMethods.map((method, index) => (
                  <div
                    key={method.title}
                    className={`grid grid-cols-[3.6rem_1fr_1.2rem] items-center gap-3 py-3 text-left text-[#071226] lg:grid-cols-[4.1rem_1fr] lg:gap-4 lg:py-5 ${
                      index > 0 ? "border-t border-[#E6D8C8]" : ""
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-[0.9rem] border border-[#FFB46E] text-[#FF7900] lg:h-14 lg:w-14">
                      {method.icon}
                    </div>
                    <div>
                      <h3 className="text-[0.78rem] font-black leading-5 lg:text-[0.95rem]">{method.title}</h3>
                      <p className="text-[0.96rem] font-black leading-5 lg:text-[1.08rem]">{method.value}</p>
                      <p className="mt-0.5 text-[0.74rem] font-medium leading-5 lg:text-[0.9rem]">{method.description}</p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center text-[#FF7900] lg:hidden" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                        <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                ))}

              </div>
            </div>

            <ContactForm />
          </div>

        </div>
      </section>
    </main>
  );
}
