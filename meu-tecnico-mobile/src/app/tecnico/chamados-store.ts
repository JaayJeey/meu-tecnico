
export type StatusChamado = 'Pendente' | 'Em andamento' | 'Concluído';

type Listener = () => void;

const statusPorChamado: Record<string, StatusChamado> = {};
const listeners = new Set<Listener>();

export function obterStatusChamado(
  id: string,
  statusInicial: StatusChamado,
): StatusChamado {
  return statusPorChamado[id] ?? statusInicial;
}

export function atualizarStatusChamado(
  id: string,
  novoStatus: StatusChamado,
): void {
  if (!id.trim()) {
    return;
  }

  statusPorChamado[id] = novoStatus;
  listeners.forEach((listener) => listener());
}

export function inscreverMudancasChamados(
  listener: Listener,
): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}
