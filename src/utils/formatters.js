export function formatCurrency(value) {
  const num = typeof value === 'string'
    ? parseFloat(value.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''))
    : Number(value);
  if (isNaN(num)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num);
}

export function parseCurrency(str) {
  if (!str && str !== 0) return 0;
  const cleaned = String(str)
    .replace(/R\$\s?/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  return parseFloat(cleaned) || 0;
}

export function maskCurrency(raw) {
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  const num = parseInt(digits, 10) / 100;
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num);
}

export function formatPercent(value, decimals = 1) {
  const num = parseFloat(value) || 0;
  return `${num.toFixed(decimals)}%`;
}

export function formatNumber(value, decimals = 2) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value) || 0);
}

export function formatShortCurrency(value) {
  const num = Number(value) || 0;
  if (Math.abs(num) >= 1_000_000) return `R$ ${(num / 1_000_000).toFixed(2)}M`.replace('.', ',');
  if (Math.abs(num) >= 1_000) return `R$ ${(num / 1_000).toFixed(1)}K`.replace('.', ',');
  return formatCurrency(num);
}
