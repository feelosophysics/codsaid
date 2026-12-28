import { useEffect, useState } from 'react'
import { subscribeUser } from '../services/auth'
import { AuthContext } from './AuthContext'

// user가 undefined면 로그인 여부를 아직 확인하는 중이고, null이면 로그아웃 상태다.
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => subscribeUser(setUser), [])

  return <AuthContext value={user}>{children}</AuthContext>
}
