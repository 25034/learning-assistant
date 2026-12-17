import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { GuestRoute, ProtectedRoute } from './components/RouteGuards.tsx'
import { AuthLayout } from './components/AuthLayout.tsx'
import { Login } from './components/Login.tsx'
import { Register } from './components/Register.tsx'
import App from './components/App.tsx'
import { Panel } from './components/Panel.tsx'
import { AuthProvider } from './components/AuthContext.tsx'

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
