type HomeSectionContent = {
  id: string;
  title: string;
  description: string;
};

type AttorneyStrength = {
  title: string;
  description: string;
};

type AttorneyContent = {
  id: string;
  eyebrow: string;
  name: string;
  quote: string;
  description: string;
  strengths: AttorneyStrength[];
  image: {
    src: string;
    alt: string;
  };
  cta: {
    label: string;
    href: string;
  };
};

type PracticeArea = {
  title: string;
  icon: "scale" | "document" | "family";
  href: string;
  items: string[];
};

type PracticeContent = {
  id: string;
  eyebrow: string;
  message: string;
  areas: PracticeArea[];
};

type CasesContent = {
  id: string;
  eyebrow: string;
  heading: string;
  disclaimer: string;
  viewAllLabel: string;
  viewAllHref: string;
};

export const homepageContent = {
  hero: {
    eyebrow: "대한변협 형사·민사 전문",
    title: "깊이 있는 검토,",
    titleAccent: "균형 잡힌 판단.",
    // Each inner array is one line from sm up; below sm every chunk starts a new line.
    descriptionLines: [
      ["의뢰인의 상황에 대한 깊은 이해와"],
      ["풍부한 사건 경험을 토대로", "최선의 해결 방향을 모색합니다."],
    ],
    // Decorative background only; it does not depict the office building.
    image: {
      src: "/images/hero-office-evening.webp",
      alt: "",
    },
  },
  attorney: {
    id: "attorney",
    eyebrow: "대표 변호사",
    name: "김찬협 변호사",
    quote: "사건은 숫자가 아니라\n한 사람의 삶입니다.",
    description:
      "법적 분쟁은 초기 대응이 결과를 크게 좌우합니다.\n사실관계를 면밀히 분석하고,\n의뢰인이 이해할 수 있는 언어로\n절차와 대응 방향을 설명드립니다.",
    strengths: [
      {
        title: "상담부터 종결까지 직접 수행",
        description:
          "사건의 시작부터 마무리까지 변호사가 직접 책임지고 진행합니다.",
      },
      {
        title: "의뢰인과의 충분한 소통",
        description:
          "대응 방향을 이해할 수 있도록 충분히 설명하고 함께 고민합니다.",
      },
    ],
    image: {
      src: "/images/attorney-kim-chan-hyeop.jpg",
      alt: "김찬협 변호사 프로필 사진",
    },
    cta: {
      label: "변호사 소개 자세히 보기",
      href: "/attorney",
    },
  },
  practice: {
    id: "practice",
    eyebrow: "업무 분야",
    message:
      "의뢰인의 권리를 지키고,\n최선의 결과를 위해 끝까지 함께하겠습니다.",
    areas: [
      {
        title: "형사",
        icon: "scale",
        href: "/practice/criminal",
        items: [
          "경찰조사 및 수사 대응",
          "고소 · 고발 대리",
          "성범죄 사건",
          "영장 · 구속 사건",
        ],
      },
      {
        title: "민사",
        icon: "document",
        href: "/practice/civil",
        items: [
          "계약 분쟁",
          "손해배상 청구",
          "대여금 · 채권 회수",
          "부동산 분쟁",
        ],
      },
      {
        title: "이혼·가사",
        icon: "family",
        href: "/practice/family",
        items: ["이혼 소송", "재산분할", "양육권 · 양육비", "상속 · 유류분"],
      },
    ],
  },
  cases: {
    id: "cases",
    eyebrow: "수행 사례",
    heading: "정천의 수행 사례를\n소개합니다.",
    disclaimer: "개별 사건의 결과는 사안에 따라 다를 수 있습니다.",
    viewAllLabel: "전체 수행 사례 보기",
    viewAllHref: "/cases",
  },
  articles: {
    id: "articles",
    title: "법률 정보",
    description:
      "자주 발생하는 법률 문제와 절차를 객관적이고 정확한 설명 중심으로 정리하여 검색과 AI 이해에 적합한 콘텐츠를 구축합니다.",
  },
  faq: {
    id: "faq",
    title: "자주 묻는 질문",
    description:
      "상담 전 준비사항, 사건 진행 절차, 비용 안내 등 의뢰인이 자주 궁금해하는 내용을 명확하게 정리할 예정입니다.",
  },
} satisfies {
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    descriptionLines: string[][];
    image: {
      src: string;
      alt: string;
    };
  };
  attorney: AttorneyContent;
  practice: PracticeContent;
  cases: CasesContent;
  articles: HomeSectionContent;
  faq: HomeSectionContent;
};
