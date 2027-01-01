/**
 * One-off: rename case studies to the "[사건 유형 결과] 한 줄 설명" format.
 *
 * Preview (changes nothing):
 *   npx sanity exec scripts/updateCaseTitles.ts --with-user-token
 * Apply:
 *   npx sanity exec scripts/updateCaseTitles.ts --with-user-token -- --apply
 *
 * A case is skipped when its current title is no longer the "from" title in
 * caseTitles.json (e.g. it was already edited in Studio), so running this
 * twice is safe. An open draft of the same case gets the new title too, so
 * publishing the draft later does not bring the old title back.
 */
import {getCliClient} from 'sanity/cli'

import caseTitles from './caseTitles.json'

type CaseTitleChange = {
  slug: string
  id: string
  from: string
  to: string
}

type CurrentTitle = {
  _id: string
  _rev: string
  title?: string
}

const client = getCliClient({apiVersion: '2025-02-19'})
const shouldApply = process.argv.includes('--apply')

async function main() {
  const changes = caseTitles as CaseTitleChange[]
  const ids = changes.flatMap((change) => [change.id, `drafts.${change.id}`])
  const documents = await client.fetch<CurrentTitle[]>(
    '*[_id in $ids]{_id, _rev, title}',
    {ids},
  )
  const documentsById = new Map(documents.map((document) => [document._id, document]))
  const transaction = client.transaction()
  let changeCount = 0

  for (const change of changes) {
    const published = documentsById.get(change.id)
    const draft = documentsById.get(`drafts.${change.id}`)

    if (!published) {
      console.log(`건너뜀 ${change.slug}: 게시된 문서를 찾지 못함`)
      continue
    }

    if (published.title === change.to) {
      console.log(`완료됨 ${change.slug}`)
      continue
    }

    if (published.title !== change.from) {
      console.log(`건너뜀 ${change.slug}: Studio에서 이미 제목이 바뀜 ("${published.title}")`)
      continue
    }

    console.log(`변경 ${change.slug}\n  전: ${change.from}\n  후: ${change.to}`)
    transaction.patch(change.id, (patch) =>
      patch.ifRevisionId(published._rev).set({title: change.to}),
    )

    if (draft && draft.title === change.from) {
      transaction.patch(draft._id, (patch) =>
        patch.ifRevisionId(draft._rev).set({title: change.to}),
      )
    }

    changeCount += 1
  }

  if (changeCount === 0) {
    console.log('\n바꿀 제목이 없습니다.')
    return
  }

  if (!shouldApply) {
    console.log(`\n미리보기: ${changeCount}건. 반영하려면 끝에 "-- --apply"를 붙여 다시 실행하세요.`)
    return
  }

  await transaction.commit({visibility: 'sync'})
  console.log(`\n${changeCount}건의 제목을 바꿨습니다.`)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
