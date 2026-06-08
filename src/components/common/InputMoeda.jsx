import { useState, useEffect } from 'react';

function rawToDisplay(raw) {
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  const num = parseInt(digits, 10) / 100;
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num);
}

export default function InputMoeda({ label, value, onChange, placeholder = 'R$ 0,00', required, hint, error }) {
  const [display, setDisplay] = useState('');

  useEffect(() => {
    if (value !== undefined && value !== null && value !== '') {
      const digits = String(Math.round(Number(value) * 100)).padStart(1, '0');
      setDisplay(rawToDisplay(digits));
    } else {
      setDisplay('');
    }
  }, [value]);

  function handleChange(e) {
    const raw = e.target.value.replace(/\D/g, '');
    setDisplay(rawToDisplay(raw));
    const numericValue = raw ? parseInt(raw, 10) / 100 : '';
    onChange(numericValue);
  }

  return (
    <div>
      {label && (
        <label className="label">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
      )}
      <input
        type="text"
        inputMode="numeric"
        value={display}
        onChange={handleChange}
        placeholder={placeholder}
        className={`input-base ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
      />
      {hint && !error && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}
