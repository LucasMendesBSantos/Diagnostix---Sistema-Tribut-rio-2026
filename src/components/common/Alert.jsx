import { AlertTriangle, CheckCircle, Info, XCircle, X } from 'lucide-react';
import { useState } from 'react';

const config = {
  success: { icon: CheckCircle, bg: 'bg-green-500/10', border: 'border-green-500/30', title: 'text-green-400', text: 'text-green-300/80', badge: 'bg-green-500/20 text-green-400' },
  warning: { icon: AlertTriangle, bg: 'bg-amber-500/10', border: 'border-amber-500/30', title: 'text-amber-400', text: 'text-amber-300/80', badge: 'bg-amber-500/20 text-amber-400' },
  danger: { icon: XCircle, bg: 'bg-red-500/10', border: 'border-red-500/30', title: 'text-red-400', text: 'text-red-300/80', badge: 'bg-red-500/20 text-red-400' },
  info: { icon: Info, bg: 'bg-blue-500/10', border: 'border-blue-500/30', title: 'text-blue-400', text: 'text-blue-300/80', badge: 'bg-blue-500/20 text-blue-400' },
};

export default function Alert({ tipo = 'info', titulo, descricao, sugestao, dismissible = false }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const c = config[tipo] || config.info;
  const Icon = c.icon;
  return (
    <div className={`${c.bg} border ${c.border} rounded-xl p-4 relative`}>
      {dismissible && (
        <button onClick={() => setDismissed(true)} className="absolute top-3 right-3 text-slate-500 hover:text-slate-300">
          <X size={14} />
        </button>
      )}
      <div className="flex gap-3">
        <Icon size={18} className={`${c.title} flex-shrink-0 mt-0.5`} />
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${c.title}`}>{titulo}</p>
          {descricao && <p className={`text-xs mt-1 leading-relaxed ${c.text}`}>{descricao}</p>}
          {sugestao && (
            <div className="mt-2">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.badge}`}>
                Sugestão: {sugestao}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
