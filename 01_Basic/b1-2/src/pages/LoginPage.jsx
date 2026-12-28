import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { authErrorMessage, loginWithEmail, signUpWithEmail } from '../services/auth'

export default function LoginPage() {
  const user = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (user) return <Navigate to={location.state?.from ?? '/items'} replace />

  async function run(login) {
    setError('')
    setIsSubmitting(true)
    try {
      await login()
    } catch (reason) {
      setError(authErrorMessage(reason))
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const isSignUp = event.nativeEvent.submitter?.value === 'signup'
    run(() => (isSignUp ? signUpWithEmail(email, password) : loginWithEmail(email, password)))
  }

  return (
    <main>
      <h1>갈피</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">이메일</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <label htmlFor="password">비밀번호</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" value="login" disabled={isSubmitting}>
          로그인
        </button>
        <button type="submit" value="signup" disabled={isSubmitting}>
          가입하기
        </button>
      </form>
      <p role="alert">{error}</p>
    </main>
  )
}
