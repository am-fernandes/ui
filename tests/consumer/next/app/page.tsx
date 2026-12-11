import { Card, Dialog, Input, PageLayout, Stack, Typography } from "@amfernandesinc/ui"
import { Badge } from "@amfernandesinc/ui/badge"
import { Button } from "@amfernandesinc/ui/button"
import { Contador } from "./contador"

// Um Server Component: a lib traz "use client" nos componentes.
export default function Page() {
  return (
    <PageLayout title="Propostas" description="O pacote instalado num app Next.js">
      <Stack>
        <Card title="Nova proposta">
          <Stack>
            <Input label="Cliente" name="cliente" />
            <Contador />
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
