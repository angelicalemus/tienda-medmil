import Image from "next/image";
import { STORE_NAME } from "@/lib/config";
import logo from "../../public/brand/medmil-logo.png";

export function BrandLogo({ size, className = "", priority }: { size: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src={logo}
      alt={`Logo de ${STORE_NAME}`}
      width={size}
      height={size}
      sizes={`${size}px`}
      quality={95}
      priority={priority}
      className={`aspect-square shrink-0 object-cover ${className}`}
    />
  );
}
