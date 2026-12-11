// biome-ignore-all lint/plugin: tela da 0.9, migra no PR das propostas
// Uma tela que ainda não migrou: o arquivo inteiro fica fora do plugin, com o
// motivo na primeira linha. Nenhuma linha daqui é acusada.
export function TelaAntiga() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Propostas</h2>
      <table className="w-full text-sm" />
    </div>
  )
}
