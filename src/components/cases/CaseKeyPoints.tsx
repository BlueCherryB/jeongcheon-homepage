type CaseKeyPointsProps = {
  keyPoints: string[];
};

/** "핵심 요약" box at the top of a case: the case in a few lines. */
export function CaseKeyPoints({ keyPoints }: CaseKeyPointsProps) {
  if (keyPoints.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="case-key-points-heading"
      className="rounded-[18px] border border-[#E3E8EF] border-l-4 border-l-[#C8A96A] bg-[#FAFBFC] px-6 py-6 sm:px-8 sm:py-7"
    >
      <h2
        id="case-key-points-heading"
        className="text-lg font-bold text-[#0C1C36]"
      >
        핵심 요약
      </h2>
      {keyPoints.length === 1 ? (
        <p className="mt-3 text-base leading-8 text-[#3A4A60]">{keyPoints[0]}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {keyPoints.map((keyPoint) => (
            <li
              key={keyPoint}
              className="relative pl-5 text-base leading-8 text-[#3A4A60] before:absolute before:left-0 before:top-[0.85em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#C8A96A]"
            >
              {keyPoint}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
