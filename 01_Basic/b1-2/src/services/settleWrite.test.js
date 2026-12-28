import { describe, expect, it, vi } from 'vitest'
import { settleWrite } from './settleWrite'

describe('settleWrite', () => {
  it('제때 끝나면 saved다', async () => {
    expect(await settleWrite(Promise.resolve())).toEqual({ status: 'saved' })
  })

  it('제때 거절되면 failed다', async () => {
    const error = new Error('거절')
    expect(await settleWrite(Promise.reject(error))).toEqual({ status: 'failed', error })
  })

  it('늦으면 queued이고, 그 뒤의 실패는 따로 알린다', async () => {
    const onLateError = vi.fn()
    let reject
    const write = new Promise((_, fail) => (reject = fail))
    expect(await settleWrite(write, { timeout: 5, onLateError })).toEqual({ status: 'queued' })
    reject(new Error('늦은 거절'))
    await vi.waitFor(() => expect(onLateError).toHaveBeenCalledOnce())
  })
})
