export default function InputPercentual({ label, value, onChange, min = 0, max = 100, required, hint, error, disabled }) {
  return (
    <div>
      {label && (
        <label className="label">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          type="number"
          min={min}
          max={max}
          step="0.1"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="0"
          disabled={disabled}
          className={`input-base pr-10 ${error ? 'border-red-500 focus:ring-red-500' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">%</span>
      </div>
      {hint && !error && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

export function PercentGroup({ fields, onChange, values, label, error }) {
  const total = fields.reduce((sum, f) => sum + (Number(values[f.key]) || 0), 0);
  const isValid = Math.abs(total - 100) < 0.5;

  return (
    <div className="space-y-3">
      {label && <label className="label">{label}</label>}
      {fields.map(f => (
        <div key={f.key}>
          <InputPercentual
            label={f.label}
            value={values[f.key]}
            onChange={v => onChange(f.key, v)}
            hint={f.hint}
          />
        </div>
      ))}
      <div className={`flex items-center justify-between text-xs px-3 py-2 rounded-lg ${isValid ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'}`}>
        <span>Total</span>
        <span className="font-bold">{total.toFixed(1)}% {!isValid && `(faltam ${(100 - total).toFixed(1)}%)`}</span>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
