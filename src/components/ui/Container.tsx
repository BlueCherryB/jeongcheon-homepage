import type { ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  className?: string;
  // wide: header and full-bleed hero, so the logo and hero copy sit further out on large screens.
  // article: case detail pages, a little wider so the body text line is about 780px on desktop.
  size?: "default" | "article" | "wide";
};

const sizeClassNames = {
  default: "max-w-6xl",
  article: "max-w-[1238px]",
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
