import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { loginUser } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = loginUser(form);
      login(session);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-blue-900/40 via-slate-900 to-slate-950 p-12 border-r border-slate-800">
        <div className="flex flex-col items-center text-center gap-4">
          <img src="/logotipo%20Diagnostix%20Grande.png" alt="DiagnostiX" className="h-24 w-auto object-contain rounded-2xl shadow-lg shadow-blue-900/50" />
          <div>
            <p className="text-3xl font-bold text-slate-100 tracking-tight">DiagnostiX</p>
            <p className="text-lg text-blue-400 font-semibold mt-0.5">Tributário 2026</p>
          </div>
        </div>
        <div>
          <blockquote className="text-2xl font-light text-slate-200 leading-relaxed mb-6">
            "A Reforma Tributária de 2026 é a maior mudança do sistema fiscal brasileiro em 30 anos. Antecipe-se."
          </blockquote>
          <div className="space-y-3">
            {['IVA Dual (CBS + IBS) com alíquota estimada de 26,5%', 'Split Payment automático via Pix e Cartão', 'Extinção gradual de ICMS, ISS, PIS e COFINS', 'Novo Imposto Seletivo sobre produtos prejudiciais'].map(item => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-600">DiagnostiX Tributário © 2026 — Plataforma de Diagnóstico Fiscal Direitos reservados a QUIM TECH</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <img src="/logotipo%20Diagnostix%20Grande.png" alt="DiagnostiX" className="h-8 w-auto object-contain rounded-lg" />
            <span className="text-base font-bold text-slate-100">DiagnostiX Tributário 2026</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-100">Bem-vindo de volta</h1>
            <p className="text-slate-400 text-sm mt-1">Acesse sua plataforma de diagnóstico fiscal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">E-mail profissional</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="contador@escritorio.com.br"
                className="input-base"
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label">Senha</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="input-base pr-11"
                  required
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Entrar <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-6">
            Não tem conta?{' '}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 font-medium">
              Criar conta gratuita
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
