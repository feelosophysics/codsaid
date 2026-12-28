import { Timestamp, collection, doc, onSnapshot, orderBy, query, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import { settleWrite } from './settleWrite'
import { toUrlKey } from '../utils/url'

const itemsRef = (uid) => collection(db, 'users', uid, 'items')

const toItem = (snapshot) => ({
  id: snapshot.id,
  ...snapshot.data(),
  isPending: snapshot.metadata.hasPendingWrites,
})

export function subscribeItems(uid, onData, onError) {
  let known = new Map()
  return onSnapshot(
    query(itemsRef(uid), orderBy('createdAt', 'desc')),
    { includeMetadataChanges: true },
    (snapshot) => {
      const changed = new Set(
        snapshot.docChanges({ includeMetadataChanges: true }).map((change) => change.doc.id),
      )
      // 그대로인 글은 이전 객체를 다시 써서 카드가 불필요하게 다시 그려지지 않게 한다.
      const items = snapshot.docs.map((document) =>
        !changed.has(document.id) && known.has(document.id) ? known.get(document.id) : toItem(document),
      )
      known = new Map(items.map((item) => [item.id, item]))
      onData({ items, fromCache: snapshot.metadata.fromCache })
    },
    onError,
  )
}

// 요청 전에 ID를 정해 두면 같은 글을 다시 보내도 두 번 저장되지 않는다.
export const createItemId = (uid) => doc(itemsRef(uid)).id

export function createItem(uid, id, values, options) {
  const now = Timestamp.now()
  const data = {
    url: values.url,
    urlKey: toUrlKey(values.url),
    title: values.title,
    note: values.note,
    action: values.action ?? null,
    doneAt: null,
    shared: values.shared ?? null,
    createdAt: now,
    updatedAt: now,
  }
  return settleWrite(setDoc(doc(itemsRef(uid), id), data), options)
}
