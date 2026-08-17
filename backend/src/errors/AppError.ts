/**
 * Erro operacional esperado (credenciais inválidas, recurso não encontrado, etc).
 * Deve ser lançado dentro de rotas/serviços e é traduzido para o formato de
 * erro JSON padronizado pelo `errorHandler`.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}
