import { describe, expect, it } from 'vitest'
import { parseShare } from './share'

const share = (values) => parseShare({ title: '', text: '', url: '', ...values })

describe('parseShare', () => {
  it('text에 섞인 링크를 찾고 첫 줄을 제목으로 쓴다', () => {
    expect(share({ text: '좋은 글이에요\nhttps://example.com/a?b=1' })).toEqual({
      url: 'https://example.com/a?b=1',
      title: '좋은 글이에요',
    })
  })

  it('title에 온 링크도 찾는다', () => {
    expect(share({ title: 'https://example.com/a' })).toEqual({ url: 'https://example.com/a', title: '' })
  })

  it('링크 뒤의 문장 부호는 뺀다', () => {
    expect(share({ text: '(https://example.com/a).' }).url).toBe('https://example.com/a')
  })

  it('링크가 없으면 주소를 비워 둔다', () => {
    expect(share({ text: '링크 없는 글' })).toEqual({ url: '', title: '링크 없는 글' })
  })
})
