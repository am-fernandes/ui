// Fixture of lint/amf-ui.grit: every line marked `erro` or `aviso` must be
// reported, and nothing else. Not part of the package build.
import { Button, Grid, Stack, TextLink, toast } from "@amfernandesinc/ui"
import { Input } from "@amfernandesinc/ui/input"
import { chunk } from "@amfernandesinc/ui/dist/chunk-1.js" // erro
import { useFieldIds } from "@amfernandesinc/ui/src/primitives/_internal/use-field-ids" // erro
import { Old } from "@am-fernandes/ui" // erro
import { Toaster } from "sonner" // erro
import * as Dialog from "@radix-ui/react-dialog" // aviso
import { DayPicker } from "react-day-picker" // aviso
import { clsx } from "clsx" // aviso
import { twMerge } from "tailwind-merge" // aviso

export function Tela() {
  return (
    <Stack>
      <div className="[&_button]:bg-red-500 flex" /> {/* erro */}
      <div className="*:rounded-none" /> {/* erro */}
      <div className="[&>[data-slot=button]]:h-12" /> {/* erro */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3" /> {/* aviso */}
      <div className={clsx("flex", twMerge("gap-2"))} /> {/* aviso */}
      <div style={{ height: 320 }} /> {/* erro */}
      <Grid columns={4}>
        <Button onClick={() => toast("ok")}>Salvar</Button>
      </Grid>
      <Input label="Nome" />
      <TextLink href="/ajuda">Ajuda</TextLink>
      <button type="button">nativo</button> {/* aviso */}
      <input name="q" /> {/* aviso */}
      <textarea /> {/* aviso */}
      <button // aviso
        type="submit"
      >
        multilinha
      </button>
      <input type="hidden" name="id" value="1" />
      <table /> {/* aviso */}
      <dl /> {/* aviso */}
      <h2>Título</h2> {/* aviso */}
      <a href="/x">link</a> {/* aviso */}
      {/* biome-ignore lint/plugin: mapa de unidades, sem componente na lib */}
      <div className="h-64" />
      <p>texto</p>
      {String(chunk) + String(useFieldIds) + String(Old) + String(Toaster) + String(Dialog) + String(DayPicker)}
    </Stack>
  )
}
