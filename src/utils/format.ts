export function formatCop(amount: number): string {
  return '$' + amount.toLocaleString('es-CO');
}

export function formatSizesLabel(sizes: string[]): string {
  if (sizes.length === 0) return '';
  if (sizes.length === 1) return `Talla ${sizes[0]}`;
  if (sizes.length === 2) return `Disponible en ${sizes[0]} y ${sizes[1]}`;
  const head = sizes.slice(0, -1).join(', ');
  const tail = sizes[sizes.length - 1];
  return `Disponible en ${head} y ${tail}`;
}
