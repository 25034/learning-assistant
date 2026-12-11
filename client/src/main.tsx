import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { GuestRoute, ProtectedRoute } from './RouteGuards.tsx'
import { AuthLayout } from './AuthLayout.tsx'
import { Login } from './Login.tsx'
import { Register } from './Register.tsx'
import App from './App.tsx'
import { Panel } from './Panel.tsx'
import { AuthProvider } from './AuthContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          <Route element={<GuestRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<App />} />
          </Route>

          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/admin/panel" element={<Panel />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
