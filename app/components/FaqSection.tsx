"use client";

import Image from "next/image";
import { useState } from "react";

const faqItems = [
  {
    question: "How much does moving cost?",
    answer:
      "You'll get an instant, accurate price in under 60 seconds using our online calculator. Your quote is based on your move size, distance, and any extras, and you can book and pay immediately in the same flow.",
  },
  {
    question: "Can I really book my move online?",
    answer:
      "Yes, you can get your price, choose your date, and confirm your booking in one simple flow. No calls, no waiting, everything is done instantly online.",
  },
  {
    question: "Do I have to pay upfront?",
    answer:
      "Once you're happy with your quote, you can secure your booking instantly with payment online. This guarantees your time slot and ensures everything is locked in.",
  },
  {
    question: "What's included in the price?",
    answer:
      "Your quote includes the truck, movers, fuel, and standard service time. Everything is clearly shown before you confirm and pay, with no hidden fees.",
  },
  {
    question: "Do you offer packing services?",
    answer:
      "Yes, you can add packing or unpacking during your quote. Your total price will update instantly, and you can book everything together in one go.",
  },
  {
    question: "Are my belongings insured?",
    answer:
      "Yes, your belongings are covered during transit, and we take extra care with every move. You'll see all included protections before confirming your booking.",
  },
  {
    question: "How far in advance should I book?",
    answer:
      "You can check availability in real-time while getting your quote. We recommend booking early, but same-day and next-day moves are often available.",
  },
  {
    question: "Do you move on weekends and public holidays?",
    answer:
      "Yes, you can select your preferred date and time directly in the booking flow, including weekends and most public holidays.",
  },
  {
    question: "What areas do you service?",
    answer:
      "We serve Cape Town, Paarl, and surrounding areas. Simply enter your locations in the quote tool to instantly check availability.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We support secure online payments, including card and EFT options. Payment is completed as part of your booking, fast, safe, and fully online.",
  },
  {
    question: "How long does it take to book?",
    answer:
      "Less than a minute. Get your price, choose your time, and confirm your move, all in one seamless flow.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faqs" className="scroll-mt-6 px-[clamp(1rem,5vw,1.5rem)] pb-14 pt-0 md:px-6 md:pb-20">
      <div className="mx-auto max-w-[1240px] rounded-[1.6rem] border border-[#EBDDCB] bg-[#FFFCF6] px-[clamp(1.1rem,5vw,1.6rem)] py-9 shadow-[0_18px_70px_rgba(15,23,42,0.04)] md:rounded-[2rem] md:px-12 md:py-14">
        <div className="md:grid md:grid-cols-[0.78fr_1.42fr] md:gap-14">
          <div className="md:pt-24">
            <div className="md:hidden">
              <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">FAQs</p>
              <h2 className="mt-3 text-[clamp(2rem,8.1vw,2.55rem)] font-black leading-[1.02] text-[#071226]">
                Frequently asked questions
              </h2>
              <p className="mt-3 text-[0.94rem] font-medium leading-6 text-[#071226]">
                Everything you need to know about moving with Wortel Movers.
              </p>
            </div>

            <div className="relative mx-auto mt-6 flex max-w-[17rem] items-center justify-center md:mt-0 md:max-w-none">
              <div className="absolute left-1/2 top-[48%] h-[12.5rem] w-[12.5rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFF3E7] md:top-[49%] md:h-[18.5rem] md:w-[18.5rem] lg:h-[20.5rem] lg:w-[20.5rem]" />
              <Image
                src="/carrots/carrot-faq-pointing.png"
                alt="Happy carrot pointing at the frequently asked questions"
                width={1536}
                height={1024}
                className="relative h-auto w-full object-contain md:w-[23rem] lg:w-[26rem]"
              />
            </div>

            <div className="mt-8 rounded-[1.1rem] border border-[#EBDDCB] bg-white p-5 text-center shadow-[0_12px_34px_rgba(15,23,42,0.06)] md:mx-auto md:mt-7 md:max-w-[20rem] md:text-left">
              <div className="mx-auto h-10 w-10 text-[#FF7900] md:mx-0">
                <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
                  <path d="M14 32V24C14 16.8 19.8 11 27 11C34.2 11 40 16.8 40 24V32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  <path d="M13 31H20V45H13C10.8 45 9 43.2 9 41V35C9 32.8 10.8 31 13 31Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
                  <path d="M41 31H34V45H41C43.2 45 45 43.2 45 41V35C45 32.8 43.2 31 41 31Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="mt-3 text-[1.1rem] font-black leading-6 text-[#071226]">Still have a question?</h3>
              <p className="mt-2 text-[0.85rem] font-medium leading-5 text-[#071226]">
                We're here to help! Reach out to our friendly team.
              </p>
              <div className="mt-4 grid gap-2">
                <a href="tel:0827223783" className="inline-flex h-11 items-center justify-center gap-2 rounded-[0.55rem] bg-[#FF7900] px-4 text-[0.9rem] font-black text-white">
                  <span>Call / WhatsApp Us</span>
                </a>
                <a href="mailto:hello@wortelmovers.com" className="inline-flex h-11 items-center justify-center gap-2 rounded-[0.55rem] border border-[#FF7900] px-4 text-[0.9rem] font-black text-[#FF7900]">
                  <span>Email Us</span>
                </a>
              </div>
            </div>
          </div>

          <div>
            <div className="hidden text-center md:block">
              <p className="text-[0.8rem] font-black uppercase tracking-[0.24em] text-[#FF7900]">FAQs</p>
              <h2 className="mt-3 text-[clamp(3rem,4.4vw,4rem)] font-black leading-[1.02] text-[#071226]">
                Frequently asked questions
              </h2>
              <p className="mt-4 text-[1.08rem] font-medium leading-7 text-[#071226]">
                Everything you need to know about moving with Wortel Movers.
              </p>
            </div>

            <div className="mt-7 space-y-2.5 md:mt-10 md:space-y-3">
              {faqItems.map((item, index) => {
                const isOpen = openIndex === index;

                return (
                  <article key={item.question} className="rounded-[0.85rem] border border-[#EBDDCB] bg-white shadow-[0_9px_24px_rgba(15,23,42,0.05)]">
                    <button
                      type="button"
                      className="grid w-full grid-cols-[2rem_1fr_1.5rem] items-center gap-3 px-3 py-3 text-left md:grid-cols-[2.4rem_1fr_2rem] md:px-5 md:py-4"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF7900] text-[0.78rem] font-black text-white md:h-8 md:w-8 md:text-[1rem]">
                        {index + 1}
                      </span>
                      <span className="text-[0.86rem] font-black leading-5 text-[#071226] md:text-[1.1rem]">{item.question}</span>
                      <span className={`flex justify-end text-[#FF7900] transition ${isOpen ? "rotate-180" : ""}`} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                          <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </button>

                    {isOpen ? (
                      <div className="mx-3 mb-3 rounded-[0.75rem] bg-[#FFF3E7] px-4 py-4 md:mx-5 md:mb-4 md:px-16 md:py-4">
                        <p className="text-[0.82rem] font-medium leading-6 text-[#071226] md:text-[0.98rem] md:leading-7">{item.answer}</p>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
