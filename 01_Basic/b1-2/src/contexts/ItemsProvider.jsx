import { useCallback, useEffect, useMemo, useState } from 'react'
import { subscribeItems } from '../services/items'
import { ItemsContext } from './ItemsContext'

const INITIAL = { status: 'loading', items: [], fromCache: true, error: null }

export default function ItemsProvider({ uid, children }) {
  const [state, setState] = useState(INITIAL)
  const [attempt, setAttempt] = useState(0)

  useEffect(
    () =>
      subscribeItems(
        uid,
        ({ items, fromCache }) => setState({ status: 'ready', items, fromCache, error: null }),
        (error) => setState({ ...INITIAL, status: 'error', error }),
      ),
    [uid, attempt],
  )

  // 오류가 난 구독은 이미 끊겼으므로 attempt를 바꿔 새로 구독한다.
  const retry = useCallback(() => {
    setState(INITIAL)
    setAttempt((count) => count + 1)
  }, [])

  const value = useMemo(() => ({ ...state, retry }), [state, retry])

  return <ItemsContext value={value}>{children}</ItemsContext>
}
