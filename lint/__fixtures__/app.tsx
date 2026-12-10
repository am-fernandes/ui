// Fixture of lint/amf-ui.grit: every line marked `erro` or `aviso` must be
// reported, and nothing else. Not part of the package build.
import { Button, toast } from "@amfernandesinc/ui"
import { Input } from "@amfernandesinc/ui/input"
import { cn } from "@amfernandesinc/ui/lib/utils"
import { chunk } from "@amfernandesinc/ui/dist/chunk-1.js" // erro
import { useFieldIds } from "@amfernandesinc/ui/src/primitives/_internal/use-field-ids" // erro
import { Old } from "@am-fernandes/ui" // erro
import { Toaster } from "sonner" // erro
import * as Dialog from "@radix-ui/react-dialog" // aviso
import { DayPicker } from "react-day-picker" // aviso

export function Tela() {
  return (
    <div className={cn("flex gap-2")}>
      <div className="[&_button]:bg-red-500 flex" /> {/* erro */}
      <div className="*:rounded-none" /> {/* erro */}
      <div className="[&>[data-slot=button]]:h-12" /> {/* erro */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3" />
      <Button onClick={() => toast("ok")}>Salvar</Button>
      <Input label="Nome" />
      <button type="button">nativo</button> {/* aviso */}
      <input name="q" /> {/* aviso */}
      <textarea /> {/* aviso */}
      <input type="hidden" name="id" value="1" />
      {String(chunk) + String(useFieldIds) + String(Old) + String(Toaster) + String(Dialog) + String(DayPicker)}
    </div>
  )
}
