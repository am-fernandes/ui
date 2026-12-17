// biome-ignore-all lint/plugin: tela da 0.9, migra no PR das propostas
"use client"

// Uma tela de cliente (Next.js) que ainda não migrou. Só comentários vêm antes
// do "use client", e o Biome só aceita o biome-ignore-all no começo do arquivo:
// ele fica na primeira linha, acima do "use client". Nenhuma linha é acusada.
export function TelaAntiga() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Propostas</h2>
      <table className="w-full text-sm" />
    </div>
  )
}
