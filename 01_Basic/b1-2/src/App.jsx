import { Navigate, Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import AuthProvider from './contexts/AuthProvider'
import ItemNewPage from './pages/ItemNewPage'
import ItemsPage from './pages/ItemsPage'
import LoginPage from './pages/LoginPage'
import { isFirebaseConfigured } from './services/firebase'

export default function App() {
  if (!isFirebaseConfigured) {
    return <main>Firebase 설정값이 없어요. .env.example을 참고해 환경변수를 채워 주세요.</main>
  }

  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/items/new" element={<ItemNewPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/items" replace />} />
      </Routes>
    </AuthProvider>
  )
}
