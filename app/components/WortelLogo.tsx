import Image from "next/image";

export default function WortelLogo() {
  return (
    <Image
      src="/logo/clipped-logo.png"
      alt="Wortel Movers"
      width={1952}
      height={806}
      priority
      className="h-auto w-[clamp(7.6rem,34vw,9.6rem)] sm:w-[210px]"
    />
  );
}
