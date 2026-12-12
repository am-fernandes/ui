// Fixture of lint/amf-ui.grit: every line marked `erro` or `aviso` must be
// reported, and nothing else. Not part of the package build.
import { Button, Checkbox, Grid, Stack, Switch, TextLink, toast } from "@amfernandesinc/ui"
import { Input } from "@amfernandesinc/ui/input"
import { chunk } from "@amfernandesinc/ui/dist/chunk-1.js" // erro
import { useFieldIds } from "@amfernandesinc/ui/src/primitives/_internal/use-field-ids" // erro
import { Old } from "@am-fernandes/ui" // erro
import { Toaster } from "sonner" // erro
import * as Dialog from "@radix-ui/react-dialog" // aviso
import { DayPicker } from "react-day-picker" // aviso
import { clsx } from "clsx" // erro
import { twMerge } from "tailwind-merge" // erro
import { cva } from "class-variance-authority" // erro
import { twJoin } from 'tailwind-merge' // erro
import * as Primitives from 'radix-ui' // aviso
import { GearIcon } from "@radix-ui/react-icons"
import * as HoverCard from "@radix-ui/react-hover-card"
export { clsx as juntar } from "clsx" // erro
const cx = require("clsx") // erro
const tm = import('tailwind-merge') // erro
const palavra = "clsx"

declare function register(name: string): object
declare const form: { register(name: string): object }
declare const methods: { form: { register(name: string): object } }
declare const aceito: boolean
declare function setAceito(value: boolean): void

export function Tela() {
  return (
    <Stack>
      <div className="[&_button]:bg-red-500 flex" /> {/* erro */}
      <div className="*:rounded-none" /> {/* erro */}
      <div className="[&>[data-slot=button]]:h-12" /> {/* erro */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3" /> {/* erro */}
      <div className={clsx("flex", twMerge("gap-2"))} /> {/* erro */}
      <div style={{ height: 320 }} /> {/* erro */}
      <Grid columns={4}>
        <Button onClick={() => toast("ok")}>Salvar</Button>
      </Grid>
      <Input label="Nome" {...register("nome")} />
      <Checkbox label="Aceito" {...register("aceito")} /> {/* erro */}
      <Switch // erro
        label="Ligado"
        {...register("ligado")}
      />
      <Checkbox label="Termos" {...form.register("termos")} /> {/* erro */}
      <Switch label="Avisos" {...methods.form.register("avisos")} /> {/* erro */}
      <Input label="Cidade" {...form.register("cidade")} />
      <Checkbox label="Aceito" checked={aceito} onCheckedChange={setAceito} />
      <TextLink href="/ajuda">Ajuda</TextLink>
      <button type="button">nativo</button> {/* erro */}
      <input name="q" /> {/* erro */}
      <textarea /> {/* erro */}
      <select name="uf" /> {/* erro */}
      <button // erro
        type="submit"
      >
        multilinha
      </button>
      <input type="hidden" name="id" value="1" />
      <input type='hidden' name="id2" value="2" />
      <input type={"hidden"} name="id3" value="3" />
      <input data-type="hidden" name="q2" /> {/* erro */}
      <div className = "p-4" /> {/* erro */}
      <div
        // biome-ignore lint/plugin: mapa de unidades, sem componente na lib
        className="h-64 w-full bg-muted"
      />
      <table /> {/* erro */}
      <dl /> {/* erro */}
      <h2>Título</h2> {/* erro */}
      <a href="/x">link</a> {/* erro */}
      {/* biome-ignore lint/plugin: mapa de unidades, sem componente na lib */}
      <div className="h-64" />
      <p>texto</p>
      {String(chunk) + String(useFieldIds) + String(Old) + String(Toaster) + String(Dialog) + String(DayPicker)}
      {String(cva) + String(twJoin) + String(Primitives) + String(GearIcon) + String(HoverCard) + String(cx) + String(tm) + palavra}
    </Stack>
  )
}
