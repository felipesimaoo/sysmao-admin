import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login     from './pages/Login'
import Dashboard from './pages/Dashboard'

function PrivateRoute({ children }) {
  return localStorage.getItem('admin_token') ? children : <Navigate to="/login" replace />
}

function Layout() {
  const navigate = useNavigate()
  const userRaw  = localStorage.getItem('admin_user')
  const user     = userRaw ? JSON.parse(userRaw) : { nome: 'Admin' }

  function logout() { localStorage.removeItem('admin_token'); localStorage.removeItem('admin_user'); navigate('/login') }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="name">SysMão</div>
          <div className="sub">painel admin</div>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({isActive}) => 'nav-link'+(isActive?' active':'')}>
            <i className="ti ti-building-store" /> Empresas
          </NavLink>
        </nav>
        <div style={{ padding:'12px 18px', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize:12, color:'rgba(255,255,255,0.5)', marginBottom:8 }}>{user.nome}</div>
          <button onClick={logout} style={{ width:'100%', padding:'6px', borderRadius:6, border:'1px solid rgba(255,255,255,0.15)', background:'transparent', fontSize:12, color:'rgba(255,255,255,0.5)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
            <i className="ti ti-logout" style={{fontSize:14}} /> Sair
          </button>
        </div>
      </aside>
      <main className="page">
        <Routes>
          <Route path="/" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*"    element={<PrivateRoute><Layout /></PrivateRoute>} />
      </Routes>
    </>
  )
}
