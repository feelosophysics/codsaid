import { parseHttpUrl } from './url'

const KEY = 'galpi.share'
const FIELDS = ['title', 'text', 'url']
const LINK = /https?:\/\/[^\s<>"]+/i
const TRAILING = /[)\].,!?'"…”’」』]+$/

function findLink(value) {
  const link = value.match(LINK)?.[0].replace(TRAILING, '')
  return link && parseHttpUrl(link) ? link : ''
}

// Android는 링크를 url이 아니라 text나 title에 담아 보내는 경우가 많다.
export function parseShare(shared) {
  const url = [shared.url, shared.text, shared.title].map(findLink).find(Boolean) ?? ''
  const withoutLink = (value) => value.replace(LINK, '').trim()
  const firstLine = withoutLink(shared.text).split('\n')[0].trim()
  return { url, title: (withoutLink(shared.title) || firstLine).slice(0, 300) }
}

// 로그인하러 다녀와도 공유 내용이 남도록, 화면을 그리기 전에 주소에서 임시 보관소로 옮긴다.
export function captureShare() {
  if (window.location.pathname !== '/items/new') return
  const params = new URLSearchParams(window.location.search)
  if (!FIELDS.some((field) => params.get(field))) return
  const shared = Object.fromEntries(FIELDS.map((field) => [field, params.get(field) ?? '']))
  sessionStorage.setItem(KEY, JSON.stringify(shared))
  window.history.replaceState(null, '', '/items/new')
}

export function readShare() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY))
  } catch {
    return null
  }
}

export const clearShare = () => sessionStorage.removeItem(KEY)
