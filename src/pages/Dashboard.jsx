import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getStats, getEmpresas, updateEmpresa, deleteEmpresa } from '../services/api'

function fmt(n) { return Number(n||0).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }

const PLANOS = ['gratis', 'basico', 'premium']

export default function Dashboard() {
  const [stats, setStats]       = useState(null)
  const [empresas, setEmpresas] = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null)
  const [form, setForm]         = useState({})
  const [busca, setBusca]       = useState('')
  const navigate                = useNavigate()

  async function carregar() {
    try {
      setLoading(true)
      const [s, e] = await Promise.all([getStats(), getEmpresas()])
      setStats(s); setEmpresas(e)
    } catch { toast.error('Erro ao carregar dados.') }
    finally { setLoading(false) }
  }

  useEffect(() => { carregar() }, [])

  function abrirModal(emp) {
    setModal(emp)
    setForm({ nome: emp.nome, plano: emp.plano, ativo: emp.ativo, email: emp.email||'', telefone: emp.telefone||'', obs: emp.obs||'' })
  }

  async function salvar() {
    try {
      await updateEmpresa(modal.id, form)
      toast.success('Empresa atualizada!')
      setModal(null); carregar()
    } catch { toast.error('Erro ao salvar.') }
  }

  async function toggleAtivo(emp) {
    try {
      await updateEmpresa(emp.id, { ativo: !emp.ativo })
      toast.success(emp.ativo ? 'Empresa desativada.' : 'Empresa ativada.')
      carregar()
    } catch { toast.error('Erro.') }
  }

  async function excluir(emp) {
    if (!window.confirm(`Excluir ${emp.nome} e TODOS os dados? Isso nao pode ser desfeito!`)) return
    try { await deleteEmpresa(emp.id); toast.success('Empresa excluida.'); carregar() }
    catch { toast.error('Erro ao excluir.') }
  }

  const filtradas = empresas.filter(e =>
    e.nome.toLowerCase().includes(busca.toLowerCase()) ||
    e.slug.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <>
      <div className="topbar">
        <h1>Empresas clientes</h1>
        <button className="btn" onClick={carregar}><i className="ti ti-refresh" /> Atualizar</button>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card"><div className="label">Empresas</div><div className="value val-blue">{stats.total_empresas}</div></div>
          <div className="stat-card"><div className="label">Usuários</div><div className="value">{stats.total_usuarios}</div></div>
          <div className="stat-card"><div className="label">Produtos</div><div className="value">{stats.total_produtos}</div></div>
          <div className="stat-card"><div className="label">Vendas</div><div className="value val-green">{stats.total_vendas}</div></div>
          <div className="stat-card"><div className="label">Receita total</div><div className="value val-green" style={{fontSize:16}}>R$ {fmt(stats.receita_plataforma)}</div></div>
        </div>
      )}

      <div style={{ display:'flex', gap:10, marginBottom:14 }}>
        <div style={{ flex:1, display:'flex', alignItems:'center', gap:8, padding:'8px 12px', border:'1px solid var(--gray-200)', borderRadius:8, background:'#fff' }}>
          <i className="ti ti-search" style={{ fontSize:16, color:'var(--gray-400)' }} />
          <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar empresa..." style={{ border:'none', outline:'none', fontSize:13, width:'100%' }} />
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Empresa</th><th>Plano</th><th>Status</th>
              <th>Usuários</th><th>Produtos</th><th>Vendas</th>
              <th>Receita</th><th>Criado em</th><th></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={9}><div className="loading">Carregando...</div></td></tr>}
            {!loading && filtradas.length === 0 && <tr><td colSpan={9}><div className="empty">Nenhuma empresa encontrada.</div></td></tr>}
            {!loading && filtradas.map(e => (
              <tr key={e.id} onClick={() => abrirModal(e)}>
                <td>
                  <div style={{ fontWeight:500 }}>{e.nome}</div>
                  <div style={{ fontSize:11, color:'var(--gray-400)' }}>/{e.slug}</div>
                </td>
                <td>
                  <span className={`badge ${e.plano === 'gratis' ? 'badge-free' : 'badge-pro'}`}>{e.plano}</span>
                </td>
                <td><span className={`badge ${e.ativo ? 'badge-ok' : 'badge-off'}`}>{e.ativo ? 'Ativa' : 'Inativa'}</span></td>
                <td>{e.total_usuarios}</td>
                <td>{e.total_produtos}</td>
                <td>{e.total_vendas}</td>
                <td style={{ color:'var(--green)', fontWeight:500 }}>R$ {fmt(e.receita_total)}</td>
                <td style={{ color:'var(--gray-400)', fontSize:12 }}>{new Date(e.criado_em).toLocaleDateString('pt-BR')}</td>
                <td onClick={ev => ev.stopPropagation()}>
                  <div style={{ display:'flex', gap:5 }}>
                    <button className={`btn btn-sm ${e.ativo ? 'btn-danger' : 'btn-primary'}`} onClick={() => toggleAtivo(e)}>
                      {e.ativo ? 'Desativar' : 'Ativar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Editar empresa</h2>
            <div className="form-group">
              <label>Nome da empresa</label>
              <input value={form.nome} onChange={e => setForm(f=>({...f, nome:e.target.value}))} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div className="form-group">
                <label>Plano</label>
                <select value={form.plano} onChange={e => setForm(f=>({...f, plano:e.target.value}))}>
                  {PLANOS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.ativo ? '1' : '0'} onChange={e => setForm(f=>({...f, ativo: e.target.value === '1'}))}>
                  <option value="1">Ativa</option>
                  <option value="0">Inativa</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input value={form.email} onChange={e => setForm(f=>({...f, email:e.target.value}))} placeholder="contato@empresa.com" />
            </div>
            <div className="form-group">
              <label>Telefone</label>
              <input value={form.telefone} onChange={e => setForm(f=>({...f, telefone:e.target.value}))} placeholder="(31) 99999-9999" />
            </div>
            <div className="form-group">
              <label>Observações</label>
              <textarea value={form.obs} onChange={e => setForm(f=>({...f, obs:e.target.value}))} rows={2} style={{ resize:'vertical' }} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-danger btn-sm" onClick={() => excluir(modal)}>Excluir empresa</button>
              <div style={{ flex:1 }} />
              <button className="btn" onClick={() => setModal(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
