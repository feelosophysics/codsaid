import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from 'firebase/firestore'
import { auth, db } from './firebase'
import { settleWrite } from './settleWrite'

export const subscribeUser = (onChange) => onAuthStateChanged(auth, onChange)

export const loginWithGoogle = () => signInWithPopup(auth, new GoogleAuthProvider())

export const loginWithEmail = (email, password) => signInWithEmailAndPassword(auth, email, password)

export const signUpWithEmail = (email, password) =>
  createUserWithEmailAndPassword(auth, email, password)

export const resetPassword = (email) => sendPasswordResetEmail(auth, email)

// 전송을 기다리는 글이 남아 있으면 'pending'을 돌려준다. force면 그 글을 버리고 로그아웃한다.
export async function logout({ force = false } = {}) {
  if (!force) {
    const pending = await settleWrite(waitForPendingWrites(db))
    if (pending.status !== 'saved') return 'pending'
  }
  await signOut(auth)
  await terminate(db)
  try {
    await clearIndexedDbPersistence(db)
    return 'cleared'
  } catch {
    return 'not-cleared'
  }
}

const MESSAGES = {
  'auth/email-already-in-use': '이미 가입한 이메일이에요. 로그인해 주세요.',
  'auth/invalid-credential': '이메일이나 비밀번호가 맞지 않아요.',
  'auth/invalid-email': '이메일 주소를 확인해 주세요.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 해요.',
  'auth/password-does-not-meet-requirements': '비밀번호가 조건에 맞지 않아요.',
  'auth/network-request-failed': '연결할 수 없어요. 인터넷 연결을 확인해 주세요.',
  'auth/popup-blocked': '로그인 창이 막혔어요. 팝업을 허용한 뒤 다시 시도해 주세요.',
  'auth/popup-closed-by-user': '로그인 창이 닫혔어요. 다시 시도해 주세요.',
  'auth/too-many-requests': '시도가 너무 많았어요. 잠시 뒤 다시 시도해 주세요.',
  'auth/unauthorized-domain': '이 주소에서는 로그인할 수 없어요. Firebase 승인 도메인을 확인해 주세요.',
}

export const authErrorMessage = (error) =>
  MESSAGES[error.code] ?? `로그인하지 못했어요. 다시 시도해 주세요. (${error.code ?? '알 수 없는 오류'})`
