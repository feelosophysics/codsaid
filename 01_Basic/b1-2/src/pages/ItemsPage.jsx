import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useItems } from '../hooks/useItems'
import { logout } from '../services/auth'

const SAVED = {
  saved: '저장했어요.',
  queued: '기기에 담아 뒀어요. 연결되면 보낼게요.',
}

export default function ItemsPage() {
  const user = useAuth()
  const location = useLocation()
  const { status, items, fromCache, error, retry } = useItems()
  const [isPending, setIsPending] = useState(false)

  async function handleLogout(force) {
    const result = await logout({ force })
    if (result === 'pending') {
      setIsPending(true)
      return
    }
    window.location.replace('/')
  }

  return (
    <main>
      <h1>내 북마크</h1>
      <p role="status">{SAVED[location.state?.saved]}</p>
      <Link to="/items/new">새로 남기기</Link>
      {status === 'loading' && <p>불러오는 중…</p>}
      {status === 'error' && (
        <p role="alert">
          불러오지 못했어요. ({error.code}) <button onClick={retry}>다시 시도</button>
        </p>
      )}
      {status === 'ready' && items.length === 0 && (
        <p>{fromCache ? '연결되면 불러옵니다.' : '아직 북마크가 없어요.'}</p>
      )}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.note || item.title || item.url}</strong>
            {item.isPending && <em> 전송 대기</em>}
            <br />
            <a href={item.url} target="_blank" rel="noreferrer">
              {item.title || item.url}
            </a>
          </li>
        ))}
      </ul>
      <p>
        {user.email} <button onClick={() => handleLogout(false)}>로그아웃</button>
      </p>
      {isPending && (
        <p role="alert">
          아직 보내지 못한 글이 있어요. <button onClick={() => handleLogout(true)}>버리고 로그아웃</button>
        </p>
      )}
    </main>
  )
}
