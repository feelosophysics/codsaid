import { describe, expect, it } from 'vitest'
import { parseHttpUrl, toUrlKey } from './url'

describe('parseHttpUrl', () => {
  it('http와 https만 받는다', () => {
    expect(parseHttpUrl(' https://example.com ')).not.toBeNull()
    expect(parseHttpUrl('javascript:alert(1)')).toBeNull()
    expect(parseHttpUrl('example.com')).toBeNull()
  })
})

describe('toUrlKey', () => {
  it.each([
    ['https://www.example.com/a/?utm_source=x', 'http://example.com/a'],
    ['https://youtu.be/abc?si=zz', 'https://www.youtube.com/watch?v=abc'],
    ['https://www.threads.net/@a/post/1?xmt=q', 'https://www.threads.com/@a/post/1'],
    ['https://example.com/?b=2&a=1', 'https://example.com/?a=1&b=2'],
    ['https://example.com/a#section', 'https://example.com/a'],
  ])('%s 와 %s 는 같은 글이다', (left, right) => {
    expect(toUrlKey(left)).toBe(toUrlKey(right))
  })

  it('내용을 가르는 값은 남긴다', () => {
    expect(toUrlKey('https://example.com/?id=1')).not.toBe(toUrlKey('https://example.com/?id=2'))
  })
})
