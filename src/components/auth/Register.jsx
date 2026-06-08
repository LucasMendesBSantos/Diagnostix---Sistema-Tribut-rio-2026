import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import { registerUser, loginUser } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ nome: '', email: '', crp: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field, val) => setForm(p => ({ ...p, [field]: val }));

  const requirements = [
    { label: 'Mínimo 8 caracteres', ok: form.password.length >= 8 },
    { label: 'Letras e números', ok: /[a-zA-Z]/.test(form.password) && /\d/.test(form.password) },
    { label: 'Senhas coincidem', ok: form.password === form.confirm && form.confirm.length > 0 },
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('As senhas não coincidem.');
    if (form.password.length < 8) return setError('A senha deve ter no mínimo 8 caracteres.');
    setLoading(true);
    try {
      registerUser({ nome: form.nome, email: form.email, crp: form.crp, password: form.password });
      const session = loginUser({ email: form.email, password: form.password });
      login(session);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-2 mb-8">
          <img src="/logotipo%20Diagnostix%20Grande.png" alt="DiagnostiX" className="h-9 w-auto object-contain rounded-xl" />
          <div>
            <span className="text-base font-bold text-slate-100">DiagnostiX</span>
            <span className="text-xs text-blue-400 ml-1 font-medium">Tributário 2026</span>
          </div>
        </div>

        <div className="card">
          <h1 className="text-xl font-bold text-slate-100 mb-1">Criar conta profissional</h1>
          <p className="text-sm text-slate-400 mb-6">Preencha os dados do contador responsável</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Nome completo <span className="text-red-400">*</span></label>
                <input type="text" value={form.nome} onChange={e => update('nome', e.target.value)} placeholder="João Silva" className="input-base" required />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="label">E-mail <span className="text-red-400">*</span></label>
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="contador@escritorio.com.br" className="input-base" required />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="label">CRC / CRP</label>
                <input type="text" value={form.crp} onChange={e => update('crp', e.target.value)} placeholder="CRC-SP 123456/O-1" className="input-base" />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="label">Senha <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input type={show ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)} placeholder="••••••••" className="input-base pr-11" required />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="label">Confirmar senha <span className="text-red-400">*</span></label>
                <input type={show ? 'text' : 'password'} value={form.confirm} onChange={e => update('confirm', e.target.value)} placeholder="••••••••" className="input-base" required />
              </div>
            </div>

            <div className="flex gap-4 flex-wrap">
              {requirements.map(r => (
                <div key={r.label} className={`flex items-center gap-1.5 text-xs ${r.ok ? 'text-green-400' : 'text-slate-500'}`}>
                  <CheckCircle size={12} className={r.ok ? 'text-green-400' : 'text-slate-600'} />
                  {r.label}
                </div>
              ))}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Criar conta e entrar'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-4">
            Já tem conta?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">Fazer login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
