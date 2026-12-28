import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { createItem, createItemId } from '../services/items'
import { clearShare, parseShare, readShare } from '../utils/share'
import { parseHttpUrl } from '../utils/url'

export default function ItemNewPage() {
  const user = useAuth()
  const navigate = useNavigate()
  const [shared] = useState(readShare)
  const [id] = useState(() => createItemId(user.uid))
  const [values, setValues] = useState(() => ({
    url: '',
    title: '',
    note: '',
    ...(shared && parseShare(shared)),
  }))
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) =>
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))

  async function handleSubmit(event) {
    event.preventDefault()
    if (!parseHttpUrl(values.url)) {
      setError('http나 https로 시작하는 주소를 넣어 주세요.')
      return
    }
    setError('')
    setIsSubmitting(true)
    const result = await createItem(user.uid, id, { ...values, url: values.url.trim(), shared })
    setIsSubmitting(false)
    if (result.status === 'failed') {
      setError(`저장하지 못했어요. 다시 시도해 주세요. (${result.error.code})`)
      return
    }
    clearShare()
    navigate('/items', { replace: true, state: { saved: result.status } })
  }

  return (
    <main>
      <h1>북마크 남기기</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="url">주소</label>
        <input id="url" name="url" type="url" value={values.url} onChange={handleChange} />
        <label htmlFor="title">제목</label>
        <input id="title" name="title" maxLength={300} value={values.title} onChange={handleChange} />
        <label htmlFor="note">한 마디</label>
        <textarea id="note" name="note" maxLength={1000} value={values.note} onChange={handleChange} />
        <p role="alert">{error}</p>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '저장 중…' : '저장'}
        </button>
      </form>
      <Link to="/items" onClick={clearShare}>
        취소
      </Link>
      <h2>시험: 공유로 받은 값</h2>
      <pre>{shared ? JSON.stringify(shared, null, 2) : '없음'}</pre>
    </main>
  )
}
