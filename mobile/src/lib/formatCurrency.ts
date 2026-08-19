/** Formata um valor monetário (string ou number, ex.: vindo de um campo
 * `Decimal` do Prisma) como "R$ 1.234,56". */
export function formatCurrency(valor: string | number): string {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}