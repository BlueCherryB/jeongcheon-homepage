"use client";

import { useLinkStatus } from "next/link";

type LinkActionLabelProps = {
  label: string;
  className?: string;
};

// "자세히 보기 →" that turns into "불러오는 중" while its parent Link navigates.
// Must be rendered inside a next/link <Link>.
export function LinkActionLabel({ label, className }: LinkActionLabelProps) {
  const { pending } = useLinkStatus();

  return (
    <span
      className={["inline-flex shrink-0 items-center whitespace-nowrap", className]
        .filter(Boolean)
        .join(" ")}
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="mr-2 h-3.5 w-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
          />
          불러오는 중
        </>
      ) : (
        <>
          {label}
          <span
            aria-hidden="true"
            className="ml-1.5 transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </>
      )}
    </span>
  );
}
