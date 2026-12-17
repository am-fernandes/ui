import { clsx } from "clsx"

// Tudo aqui o lint do app tem de recusar.
export function Tela({ ativo }: { ativo: boolean }) {
  return (
    <div className={clsx("p-4", ativo && "bg-primary")}>
      <h2>Propostas</h2>
      <button type="button">Salvar</button>
      <a href="/ajuda">Ajuda</a>
    </div>
  )
}
