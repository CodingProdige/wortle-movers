import type { ReactNode } from "react";

type FeatureCardProps = {
  title: string;
  description: string;
  icon: ReactNode;
};

export default function FeatureCard({ title, description, icon }: FeatureCardProps) {
  return (
    <div className="flex flex-col items-center gap-[clamp(0.55rem,2.2vw,0.78rem)] px-[clamp(0.18rem,1.1vw,0.55rem)] text-center md:flex-row md:items-start md:gap-5 md:px-0 md:text-left">
      <div className="flex h-[clamp(1.85rem,8vw,2.55rem)] w-[clamp(1.85rem,8vw,2.55rem)] shrink-0 items-center justify-center text-[#FF7900] md:h-[52px] md:w-[52px]">
        {icon}
      </div>
      <div className="min-w-0 md:pt-0.5">
        <h3 className="text-[clamp(0.74rem,3.15vw,0.92rem)] font-black leading-tight text-[#071226] md:text-[18px] md:leading-6">
          {title}
        </h3>
        <p className="mt-1.5 text-[clamp(0.7rem,2.95vw,0.86rem)] font-medium leading-snug text-[#071226] md:mt-1.5 md:max-w-[245px] md:text-[16px] md:leading-7">
          {description}
        </p>
      </div>
    </div>
  );
}
