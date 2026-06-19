import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { adminLogin } from '../services/api'

export default function Login() {
  const [form, setForm]     = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate            = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await adminLogin(form.username, form.password)
      localStorage.setItem('admin_token', data.access_token)
      localStorage.setItem('admin_user', JSON.stringify({ nome: data.nome }))
      toast.success(`Bem-vindo, ${data.nome}!`)
      navigate('/')
    } catch {
      toast.error('Credenciais incorretas.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0f1923' }}>
      <div style={{ background:'#fff', borderRadius:16, padding:'40px 36px', width:360, boxShadow:'0 8px 40px rgba(0,0,0,0.3)' }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:11, fontWeight:600, color:'#1a6fc4', textTransform:'uppercase', letterSpacing:2, marginBottom:6 }}>SysMão</div>
          <div style={{ fontSize:22, fontWeight:600, color:'#0f1923' }}>Painel Admin</div>
          <div style={{ fontSize:13, color:'#888780', marginTop:4 }}>Acesso restrito</div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Usuário admin</label>
            <input value={form.username} onChange={e => setForm(f=>({...f,username:e.target.value}))} placeholder="sysmao" required />
          </div>
          <div className="form-group" style={{marginBottom:20}}>
            <label>Senha</label>
            <input type="password" value={form.password} onChange={e => setForm(f=>({...f,password:e.target.value}))} placeholder="••••••••" required />
          </div>
          <button type="submit" disabled={loading} style={{ width:'100%', padding:'10px', borderRadius:8, background: loading?'#85B7EB':'#1a6fc4', color:'#fff', border:'none', fontSize:14, fontWeight:500, cursor: loading?'not-allowed':'pointer' }}>
            {loading ? 'Entrando...' : 'Entrar no painel'}
          </button>
        </form>
      </div>
    </div>
  )
}
