const TRACKING = /^(utm_.+|fbclid|gclid|igsh|igshid|xmt|mibextid)$/i

export function parseHttpUrl(value) {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

// 같은 글을 가리키는 주소를 한 형태로 맞춘다. 비교에만 쓰고 원래 주소는 바꾸지 않는다.
export function toUrlKey(value) {
  const url = parseHttpUrl(value)
  if (!url) return ''

  let host = url.hostname.replace(/^(www|m)\./, '')
  let path = url.pathname
  const params = new URLSearchParams(url.search)

  if (host === 'threads.net') host = 'threads.com'
  if (host === 'twitter.com') host = 'x.com'
  if (host === 'youtu.be') {
    params.set('v', path.slice(1))
    host = 'youtube.com'
    path = '/watch'
  }
  if (host === 'youtube.com') params.delete('si')
  if (host === 'x.com') {
    params.delete('s')
    params.delete('t')
  }
  for (const name of [...params.keys()]) {
    if (TRACKING.test(name)) params.delete(name)
  }
  params.sort()

  const port = url.port ? `:${url.port}` : ''
  const search = params.size ? `?${params}` : ''
  const hash = /^#(\/|!)/.test(url.hash) ? url.hash : ''
  return `${host}${port}${path.replace(/\/+$/, '')}${search}${hash}`
}
