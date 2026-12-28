import { Navigate, Outlet, useLocation } from 'react-router'
import ItemsProvider from '../contexts/ItemsProvider'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute() {
  const user = useAuth()
  const location = useLocation()

  if (user === undefined) return <main>불러오는 중…</main>
  if (user === null) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  // key가 바뀌면 이전 계정의 목록이 남지 않고 처음부터 다시 시작한다.
  return (
    <ItemsProvider key={user.uid} uid={user.uid}>
      <Outlet />
    </ItemsProvider>
  )
}
