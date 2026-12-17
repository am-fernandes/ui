import { Card, Dialog, Input, PageLayout, Stack, Typography } from "@amfernandesinc/ui"
import { Badge } from "@amfernandesinc/ui/badge"
import { Button } from "@amfernandesinc/ui/button"
import { useState } from "react"

export function App() {
  const [clicks, setClicks] = useState(0)
  return (
    <PageLayout title="Propostas" description="O pacote instalado num app Vite">
      <Stack>
        <Card title="Nova proposta">
          <Stack>
            <Input label="Cliente" name="cliente" />
            <Button onClick={() => setClicks((n) => n + 1)}>Salvar</Button>
            <Typography>Cliques: {clicks}</Typography>
          </Stack>
        </Card>
        <Badge>Em análise</Badge>
        <Dialog
          trigger={<Button variant="outline">Abrir detalhes</Button>}
          title="Detalhes da proposta"
        >
          <Typography>Assinada em 10/12/2026.</Typography>
        </Dialog>
      </Stack>
    </PageLayout>
  )
}
