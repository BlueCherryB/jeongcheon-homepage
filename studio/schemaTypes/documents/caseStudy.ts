import {defineArrayMember, defineField, defineType} from 'sanity'
import {portableTextBlock} from '../objects/blockContent'

const caseCategoryTitles: Record<string, string> = {
  criminal: '형사',
  civil: '민사',
  family: '이혼·가사',
  advisory: '기타',
}

const caseCategoryOptions = [
  {title: caseCategoryTitles.criminal, value: 'criminal'},
  {title: caseCategoryTitles.civil, value: 'civil'},
  {title: caseCategoryTitles.family, value: 'family'},
  {title: caseCategoryTitles.advisory, value: 'advisory'},
]

const sanityApiVersion = '2025-02-19'
const slugPattern = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/
const sequentialSlugPattern = /^case_(\d+)$/

type InitialValueContext = {
  getClient: (options: {apiVersion: string}) => {
    fetch: <T>(query: string, params?: Record<string, unknown>) => Promise<T>
  }
}

type ValidationContext = InitialValueContext & {
  document?: {
    _id?: string
    category?: string
    featured?: boolean
    sortOrder?: number
  }
}

function hasDuplicateTags(tags: string[]): boolean {
  const normalizedTags = tags.map((tag) => tag.trim().toLocaleLowerCase())

  return normalizedTags.some((tag, index) => tag && normalizedTags.indexOf(tag) !== index)
}

function isValidCaseSlug(value: unknown): boolean {
  if (!value || typeof value !== 'object' || !('current' in value)) {
    return false
  }

  const slug = value.current

  return typeof slug === 'string' && slugPattern.test(slug)
}

async function getNextCaseStudySlug(context: InitialValueContext): Promise<string> {
  const client = context.getClient({apiVersion: sanityApiVersion})
  const slugs = await client.fetch<string[]>(
    `*[_type == "caseStudy" && defined(slug.current)].slug.current`,
  )
  const nextNumber =
    slugs.reduce((maxNumber, slug) => {
      const match = sequentialSlugPattern.exec(slug)

      if (!match) {
        return maxNumber
      }

      const number = Number(match[1])

      return Number.isInteger(number) && number > maxNumber ? number : maxNumber
    }, 0) + 1

  return `case_${String(nextNumber).padStart(3, '0')}`
}

async function isUniqueCaseSlug(
  value: unknown,
  context: ValidationContext,
): Promise<true | string> {
  if (!value || typeof value !== 'object' || !('current' in value)) {
    return true
  }

  const slug = value.current

  if (typeof slug !== 'string' || !slugPattern.test(slug)) {
    return true
  }

  const documentId = context.document?._id?.replace(/^drafts\./, '')

  if (!documentId) {
    return true
  }

  const client = context.getClient({apiVersion: sanityApiVersion})
  const duplicateId = await client.fetch<string | null>(
    `*[
      _type == "caseStudy" &&
      slug.current == $slug &&
      !(_id in [$publishedId, $draftId])
    ][0]._id`,
    {
      slug,
      publishedId: documentId,
      draftId: `drafts.${documentId}`,
    },
  )

  return duplicateId ? '이미 사용 중인 업무 사례 주소입니다.' : true
}

function validateUniqueCaseSlug(value: unknown, context: unknown): Promise<true | string> {
  return isUniqueCaseSlug(value, context as ValidationContext)
}

async function validateFeaturedSortOrder(
  value: unknown,
  context: ValidationContext,
): Promise<true | string> {
  const document = context.document

  if (document?.featured !== true) {
    return true
  }

  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5) {
    return '대표 사례로 노출하려면 1부터 5 사이의 메인 노출 순서를 입력해주세요.'
  }

  const documentId = document._id?.replace(/^drafts\./, '')

  if (!documentId) {
    return true
  }

  const client = context.getClient({apiVersion: sanityApiVersion})
  const duplicateCount = await client.fetch<number>(
    `count(*[
      _type == "caseStudy" &&
      featured == true &&
      sortOrder == $sortOrder &&
      !(_id in [$publishedId, $draftId])
    ])`,
    {
      sortOrder: value,
      publishedId: documentId,
      draftId: `drafts.${documentId}`,
    },
  )

  return duplicateCount > 0
    ? '같은 메인 노출 순서를 사용하는 대표 사례가 있습니다.'
    : true
}

function validateSortOrder(value: unknown, context: unknown): Promise<true | string> {
  return validateFeaturedSortOrder(value, context as ValidationContext)
}

export const caseStudy = defineType({
  name: 'caseStudy',
  title: '업무 사례',
  type: 'document',
  __experimental_formPreviewTitle: false,
  initialValue: async (_params, context) => ({
    slug: {
      _type: 'slug',
      current: await getNextCaseStudySlug(context),
    },
  }),
  groups: [
    {name: 'basic', title: '기본 정보', default: true},
    {name: 'simpleWriting', title: '간편 작성'},
    {name: 'content', title: '본문'},
    {name: 'processing', title: '원문 관리'},
    {name: 'settings', title: '게시 설정'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: '제목',
      type: 'string',
      group: 'basic',
      description:
        "업무 사례 목록과 상세 페이지에 표시되는 제목입니다. '[사건 유형 + 결과] 한 줄 설명' 형식을 권장합니다. 예: [사기 무혐의] 투자금 편취 고소 사건, 기망 의사 부인으로 불송치",
      validation: (Rule) => Rule.max(120).error('제목은 120자 이내로 입력해주세요.'),
    }),
    defineField({
      name: 'slug',
      title: '주소',
      type: 'slug',
      group: 'basic',
      description: '새 문서 생성 시 자동 부여되는 상세 페이지 URL입니다. 예: /cases/case_001',
      hidden: true,
      readOnly: true,
      validation: (Rule) =>
        Rule.custom((value) =>
          !value || isValidCaseSlug(value)
            ? true
            : '주소는 소문자 영문, 숫자, 하이픈, 언더스코어만 사용할 수 있으며 기호로 시작하거나 끝날 수 없습니다.',
        )
          .custom(validateUniqueCaseSlug)
          .error('올바른 주소를 입력해주세요.'),
    }),
    defineField({
      name: 'category',
      title: '사건 분야',
      type: 'string',
      group: 'basic',
      options: {
        list: caseCategoryOptions,
        layout: 'radio',
      },
    }),
    defineField({
      name: 'caseType',
      title: '사건 유형',
      type: 'reference',
      group: 'basic',
      description: '기존 유형을 선택하거나 새 유형을 만들어 재사용합니다.',
      to: [{type: 'caseType'}],
      options: {
        sort: [{field: 'title', direction: 'asc'}],
      },
    }),
    defineField({
      name: 'result',
      title: '사건 결과',
      type: 'string',
      group: 'basic',
      description: '목록과 상세 화면에서 강조할 사건 결과입니다. 예: 무혐의, 승소, 조정 성립',
      hidden: ({document}) => document?.category === 'advisory',
      validation: (Rule) =>
        Rule.max(120)
          .custom((value, context) =>
            context.document?.category === 'advisory' ||
            (typeof value === 'string' && value.trim())
              ? true
              : '기타 이외의 업무 사례에는 사건 결과를 입력해주세요.',
          )
          .error('사건 결과를 확인해주세요.'),
    }),
    defineField({
      name: 'resultDetail',
      title: '세부 결과',
      type: 'string',
      group: 'basic',
      description: '결과 배지 아래에 작게 표시할 추가 결과를 입력합니다. 예: 위자료 3천만원, 집행유예, 벌금 감경',
      hidden: ({document}) => document?.category === 'advisory',
      validation: (Rule) => Rule.max(120).error('세부 결과는 120자 이내로 입력해주세요.'),
    }),
    defineField({
      name: 'tags',
      title: '사건 태그',
      type: 'array',
      group: 'basic',
      description: '사기, 폭행, 형사합의 등 사건 키워드를 입력합니다.',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (Rule) =>
            Rule.max(15).error('사건 태그는 15자 이내로 입력해주세요.').custom((value) => {
              if (typeof value !== 'string') {
                return true
              }

              if (!value.trim()) {
                return '빈 사건 태그는 입력할 수 없습니다.'
              }

              if (value !== value.trim()) {
                return '사건 태그의 앞뒤 공백을 제거해주세요.'
              }

              return true
            }),
        }),
      ],
      options: {
        layout: 'tags',
      },
      validation: (Rule) =>
        Rule.max(5)
          .error('사건 태그는 최대 5개까지 입력할 수 있습니다.')
          .custom((value) => {
            if (!Array.isArray(value)) {
              return true
            }

            const tags = value.filter((tag): tag is string => typeof tag === 'string')

            return hasDuplicateTags(tags)
              ? '중복된 사건 태그가 있습니다. 하나만 남겨주세요.'
              : true
          }),
    }),
    defineField({
      name: 'keyPoints',
      title: '핵심 요약',
      type: 'array',
      group: ['basic', 'simpleWriting'],
      description:
        '선택 항목입니다. 상세 페이지 판결문 이미지 아래 \'핵심 요약\' 상자에 표시됩니다. 사건 내용 → 쟁점 → 결과 순으로 2~4줄, 한 줄에 한 문장을 권장합니다. 비워두면 \'목록 요약\'이 대신 표시되고, 둘 다 비어 있으면 상자를 표시하지 않습니다.',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (Rule) =>
            Rule.max(160)
              .error('한 줄은 160자 이내로 입력해주세요.')
              .custom((value) =>
                typeof value !== 'string' || value.trim()
                  ? true
                  : '빈 줄은 입력할 수 없습니다.',
              ),
        }),
      ],
      validation: (Rule) => Rule.max(4).error('핵심 요약은 최대 4줄까지 입력할 수 있습니다.'),
    }),
    defineField({
      name: 'mainImage',
      title: '대표 이미지',
      type: 'object',
      group: 'basic',
      description:
        '상세 페이지 본문 맨 위에 크게 표시됩니다. 판결문·결정문은 당사자 이름·주소·주민등록번호 등 개인정보를 반드시 가린 뒤 올려주세요.',
      fields: [
        defineField({
          name: 'image',
          title: '이미지',
          type: 'image',
          options: {
            hotspot: true,
          },
        }),
        defineField({
          name: 'displayMode',
          title: '상세 이미지 표시 방식',
          type: 'string',
          description: '사진은 채우기를, 문서·판결문·스크린샷은 전체 표시를 선택해 주세요.',
          initialValue: 'contain',
          options: {
            list: [
              {title: '사진 채우기', value: 'cover'},
              {title: '문서 전체 표시', value: 'contain'},
            ],
            layout: 'radio',
          },
        }),
      ],
      preview: {
        select: {
          media: 'image',
        },
        prepare({media}) {
          return {
            media,
            title: '판결문 이미지',
          }
        },
      },
    }),
    defineField({
      name: 'searchKeywords',
      title: '검색 키워드',
      type: 'array',
      group: 'basic',
      description: '웹사이트 검색 발견성을 높일 보조 키워드를 입력합니다. 예: 사기, 투자사기, 보이스피싱',
      of: [defineArrayMember({type: 'string', validation: (Rule) => Rule.max(30)})],
      options: {layout: 'tags'},
      validation: (Rule) => Rule.max(10),
    }),
    defineField({
      name: 'useNumberedSectionHeadings',
      title: '섹션 제목 스타일 적용',
      type: 'boolean',
      group: 'simpleWriting',
      description:
        '활성화하면 간편 작성 본문의 H2 소제목을 모바일에서 금색 번호와 세로 구분선이 있는 섹션 제목으로 표시합니다. 번호는 자동으로 생성됩니다.',
      initialValue: false,
    }),
    defineField({
      name: 'articleBody',
      title: '간편 작성 본문',
      type: 'array',
      group: 'simpleWriting',
      of: [
        portableTextBlock,
        defineArrayMember({
          name: 'articleSpacer',
          title: '여백 삽입',
          type: 'object',
          fields: [
            defineField({
              name: 'size',
              title: '여백 크기',
              type: 'string',
              options: {
                list: [
                  {title: 'Small (16px)', value: 'small'},
                  {title: 'Medium (32px)', value: 'medium'},
                  {title: 'Large (48px)', value: 'large'},
                ],
              },
              initialValue: 'medium',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {size: 'size'},
            prepare: ({size}) => ({
              title: '여백 삽입',
              subtitle: `${size === 'small' ? 16 : size === 'large' ? 48 : 32}px 공간`,
            }),
          },
        }),
      ],
      description:
        'ChatGPT 등에서 작성한 완성된 글을 그대로 붙여넣을 수 있습니다. 이 필드가 입력된 경우 공개 상세 페이지에서는 기존 분할 본문보다 우선 사용합니다.',
    }),
    defineField({
      name: 'summary',
      title: '목록 요약',
      type: 'text',
      rows: 3,
      // Shown in both tabs so it can be filled in for simple-writing and
      // legacy split-body cases alike.
      group: ['simpleWriting', 'basic'],
      description:
        '선택 항목입니다. 입력하면 업무 사례 목록·홈 화면 카드에 이 문구가 먼저 표시되고, SEO 탭의 설명이 비어 있으면 검색 결과 설명으로도 쓰입니다. 비워두면 본문 첫 문단이 자동으로 사용됩니다. 1~2문장, 120자 안팎을 권장합니다.',
      validation: (Rule) => [
        Rule.custom((value) =>
          value === undefined || value.trim().length > 0
            ? true
            : '공백만 입력할 수는 없습니다. 내용을 모두 지우거나 요약 문장을 입력해주세요.',
        ),
        Rule.max(220).warning('목록에는 220자까지만 표시되고 나머지는 생략됩니다.'),
      ],
    }),
    defineField({
      name: 'rawSource',
      title: '원문 내용',
      type: 'text',
      rows: 18,
      group: 'processing',
      description:
        '한글 문서 등에서 복사한 원문을 그대로 붙여 넣습니다. 원문 자동 정리 기능은 이 내용을 바탕으로 편집 필드를 채우며, 원문은 다시 정리할 수 있도록 보존됩니다.',
    }),
    defineField({
      name: 'overview',
      title: '사건 개요',
      type: 'blockContent',
      group: 'content',
    }),
    defineField({
      name: 'legalIssues',
      title: '주요 법적 쟁점',
      type: 'blockContent',
      group: 'content',
    }),
    defineField({
      name: 'legalIssuesUseBullets',
      title: '주요 쟁점 불릿 표시',
      type: 'boolean',
      group: 'content',
      initialValue: false,
      description:
        '켜면 주요 쟁점의 모든 단락을 불릿 목록으로 표시합니다. 끄면 작성한 Portable Text 서식을 그대로 표시합니다.',
    }),
    defineField({
      name: 'response',
      title: '변호인의 대응·조력',
      type: 'blockContent',
      group: 'content',
    }),
    defineField({
      name: 'outcome',
      title: '사건 결과 상세',
      type: 'blockContent',
      group: 'content',
    }),
    defineField({
      name: 'publishedAt',
      title: '게시일',
      type: 'datetime',
      group: 'settings',
      description: '웹사이트 연동 후 공개 목록과 상세 페이지의 정렬 기준일로 사용할 날짜입니다.',
    }),
    defineField({
      name: 'featured',
      title: '메인 대표 사례로 노출',
      type: 'boolean',
      group: 'settings',
      description: '향후 홈페이지나 강조 영역에 표시할 때 사용할 편집 설정입니다.',
      initialValue: false,
    }),
    defineField({
      name: 'sortOrder',
      title: '메인 노출 순서',
      type: 'number',
      group: 'settings',
      description:
        '대표 사례로 노출할 때 1부터 5 사이의 순서를 입력합니다.',
      validation: (Rule) =>
        Rule.integer()
          .min(1)
          .max(5)
          .custom(validateSortOrder)
          .error('메인 노출 순서는 1부터 5 사이의 정수로 입력해주세요.'),
    }),
    defineField({
      name: 'seo',
      title: 'SEO 설정',
      type: 'seoFields',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      category: 'category',
      caseType: 'caseType.title',
      result: 'result',
      featured: 'featured',
      sortOrder: 'sortOrder',
      media: 'mainImage.image',
    },
    prepare({title, category, caseType, result, featured, sortOrder, media}) {
      const categoryTitle = category ? caseCategoryTitles[category] || '분야 미지정' : '분야 미지정'
      const subtitleItems = [categoryTitle, caseType, result].filter(Boolean)
      const previewTitle =
        featured && typeof sortOrder === 'number'
          ? `[대표 ${sortOrder}] ${title || '제목 없음'}`
          : title || '제목 없음'

      return {
        title: previewTitle,
        subtitle: subtitleItems.join(' · '),
        media,
      }
    },
  },
  orderings: [
    {
      name: 'publishedAtDesc',
      title: '게시일 최신순',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
    {
      name: 'sortOrderAsc',
      title: '수동 노출 순서',
      by: [
        {field: 'sortOrder', direction: 'asc'},
        {field: 'publishedAt', direction: 'desc'},
      ],
    },
    {
      name: 'titleAsc',
      title: '제목순',
      by: [{field: 'title', direction: 'asc'}],
    },
  ],
})
