// Firestore 쓰기 Promise는 서버가 받은 뒤에야 끝나므로 오프라인에서는 계속 기다리게 된다.
// 정해진 시간까지만 기다리고, 늦으면 기기에 보관된 상태(queued)로 본다.
export function settleWrite(promise, { timeout = 3000, onLateError } = {}) {
  return new Promise((resolve) => {
    let queued = false
    const timer = setTimeout(() => {
      queued = true
      resolve({ status: 'queued' })
    }, timeout)

    promise.then(
      () => {
        clearTimeout(timer)
        resolve({ status: 'saved' })
      },
      (error) => {
        clearTimeout(timer)
        if (queued) onLateError?.(error)
        else resolve({ status: 'failed', error })
      },
    )
  })
}
