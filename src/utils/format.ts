const krWhole = new Intl.NumberFormat('da-DK', {
  style: 'currency',
  currency: 'DKK',
  maximumFractionDigits: 0,
});

const krDec = new Intl.NumberFormat('da-DK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const intFmt = new Intl.NumberFormat('da-DK', {
  maximumFractionDigits: 0,
});

export function formatDkk(amount: number): string {
  return krWhole.format(Math.round(amount));
}

export function formatKrPerUnit(amount: number): string {
  return `${krDec.format(amount)} kr.`;
}

export function formatInt(value: number): string {
  return intFmt.format(Math.round(value));
}
