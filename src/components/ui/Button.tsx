import type { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  href: string;
  variant?: "primary" | "secondary" | "accent";
  className?: string;
};

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "border-[#102B52] bg-[#102B52] text-white hover:bg-[#0B2142] focus-visible:outline-[#102B52]",
  secondary:
    "border-zinc-300 bg-white text-[#102B52] hover:bg-zinc-50 focus-visible:outline-[#C8A96A]",
  // Gold button for use on the navy header.
  accent:
    "border-[#C8A96A] bg-[#C8A96A] text-[#102B52] hover:border-[#D6BA80] hover:bg-[#D6BA80] focus-visible:outline-[#C8A96A]",
};

export function Button({
  children,
  href,
  variant = "primary",
  className,
}: ButtonProps) {
  return (
    <a
      href={href}
      className={[
        "inline-flex items-center justify-center border px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
        variantClasses[variant],
        className,
      ].join(" ")}
    >
      {children}
    </a>
  );
}
