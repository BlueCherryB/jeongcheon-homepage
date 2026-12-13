export type EyebrowAlign = "left" | "center" | "centerOnMobile";

type EyebrowProps = {
  children: string;
  align?: EyebrowAlign;
  // dark: on a navy background (hero), uses the lighter gold for the label.
  tone?: "light" | "dark";
  className?: string;
};

const lineClassName = "h-px w-16 shrink-0 bg-[#C8A96A]/80 sm:w-32 lg:w-48";

// Small gold section label shared by the hero and home sections.
// left: label + line on the right. center: lines on both sides.
// centerOnMobile: centered below sm, left-aligned from sm.
export function Eyebrow({
  children,
  align = "left",
  tone = "light",
  className,
}: EyebrowProps) {
  const containerClassName = {
    left: "flex items-center",
    center: "flex items-center justify-center",
    centerOnMobile: "flex items-center justify-center sm:justify-start",
  }[align];

  const leadingLineClassName = {
    left: "hidden",
    center: lineClassName,
    centerOnMobile: `${lineClassName} sm:hidden`,
  }[align];

  return (
    <div
      className={[containerClassName, "gap-4", className]
        .filter(Boolean)
        .join(" ")}
    >
      <span aria-hidden="true" className={leadingLineClassName} />
      <p
        className={[
          "shrink-0 text-[15px] font-semibold tracking-wide sm:text-[18px] lg:text-[20px]",
          tone === "dark" ? "text-[#C8A96A]" : "text-[#8C6A2C]",
        ].join(" ")}
      >
        {children}
      </p>
      <span aria-hidden="true" className={lineClassName} />
    </div>
  );
}
