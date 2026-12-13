import type { ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  className?: string;
  // wide: header and full-bleed hero, so the logo and hero copy sit further out on large screens.
  size?: "default" | "wide";
};

const sizeClassNames = {
  default: "max-w-6xl",
  wide: "max-w-6xl lg:max-w-[1568px] lg:px-16",
} as const;

export function Container({
  children,
  className,
  size = "default",
}: ContainerProps) {
  return (
    <div
      className={["mx-auto w-full px-6", sizeClassNames[size], className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
