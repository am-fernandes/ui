import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { expect, userEvent, within } from "storybook/test"

import { formatBRL } from "@/lib/currency"
import { formatDate } from "@/lib/date"
import { frame } from "../../../.storybook/frame"
import { Card } from "../../data/card"
import { DescriptionList } from "../../data/description-list"
import { CurrencyInput } from "../../domain/currency-input"
import { Combobox, type ComboboxOption } from "../../forms/combobox"
import { DateInput } from "../../forms/date-input"
import { FormLayout } from "../../forms/form-layout"
import { Button } from "../../primitives/button"
import { Input } from "../../primitives/input"
import { Stack } from "../../primitives/stack"
import { Switch } from "../../primitives/switch"

const estadoOptions: ComboboxOption[] = [
  { value: "AC", label: "Acre" },
  { value: "BA", label: "Bahia" },
  { value: "DF", label: "Distrito Federal" },
  { value: "MG", label: "Minas Gerais" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "RS", label: "Rio Grande do Sul" },
  { value: "SP", label: "São Paulo" },
]

type FormValues = {
  email: string
  estado: string
  nascimento: string
  salario: number
  aceitaTermos: boolean
}

const meta: Meta = {
  title: "Form Integration/RHF Form",
  tags: ["autodocs"],
  decorators: [frame({ width: 420 })],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Exemplo completo de integração com react-hook-form combinando Input (register), Combobox/DateInput/CurrencyInput (Controller) e Switch (Controller). Use como referência viva ao migrar formulários para a lib. Veja a aba **Form Integration** para a documentação detalhada.",
      },
    },
  },
}

export default meta

type Story = StoryObj

function RhfForm() {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      email: "",
      estado: "",
      nascimento: "",
      salario: 0,
      aceitaTermos: false,
    },
    mode: "onBlur",
  })
  const [submitted, setSubmitted] = useState<FormValues | null>(null)

  const onSubmit = (data: FormValues) => setSubmitted(data)

  return (
    <Stack gap="lg">
      {/* noValidate: sem ele o navegador barra o envio antes do react-hook-form,
            e os campos mostram as mensagens da validação nativa da lib, não as das regras. */}
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormLayout
          columns={1}
          actions={
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  reset()
                  setSubmitted(null)
                }}
              >
                Limpar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                Enviar
              </Button>
            </>
          }
        >
          <Input
            label="E-mail"
            type="email"
            required
            placeholder="voce@empresa.com"
            {...register("email", {
              required: "Informe o e-mail",
              pattern: {
                value: /\S+@\S+\.\S+/,
                message: "Formato de e-mail inválido",
              },
            })}
            error={errors.email?.message}
          />

          <Controller
            control={control}
            name="estado"
            rules={{ required: "Selecione um estado" }}
            render={({ field, fieldState }) => (
              <Combobox
                label="Estado"
                required
                options={estadoOptions}
                value={field.value}
                onValueChange={field.onChange}
                error={fieldState.error?.message}
                placeholder="Selecione um estado"
              />
            )}
          />

          <Controller
            control={control}
            name="nascimento"
            rules={{ required: "Informe a data de nascimento" }}
            render={({ field, fieldState }) => (
              <DateInput
                label="Data de nascimento"
                required
                value={field.value ?? ""}
                onValueChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="salario"
            rules={{
              required: "Informe o salário",
              min: { value: 0.01, message: "Deve ser maior que zero" },
            }}
            render={({ field, fieldState }) => (
              <CurrencyInput
                label="Salário pretendido"
                required
                value={field.value ?? 0}
                onValueChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="aceitaTermos"
            rules={{
              validate: (value) => value === true || "Você precisa aceitar os termos",
            }}
            render={({ field, fieldState }) => (
              <Switch
                label="Aceito os termos de uso"
                checked={field.value}
                onCheckedChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </FormLayout>
      </form>

      {submitted ? (
        <Card title="Dados enviados">
          <DescriptionList
            columns={1}
            items={[
              { label: "E-mail", value: submitted.email },
              { label: "Estado", value: submitted.estado },
              { label: "Data de nascimento", value: formatDate(submitted.nascimento) },
              { label: "Salário pretendido", value: formatBRL(submitted.salario) },
              { label: "Aceito os termos", value: submitted.aceitaTermos ? "Sim" : "Não" },
            ]}
          />
        </Card>
      ) : null}
    </Stack>
  )
}

export const Default: Story = {
  name: "Formulário completo com RHF",
  render: () => <RhfForm />,
}

export const EnvioVazio: Story = {
  name: "Envio vazio mostra os erros da lib",
  render: () => <RhfForm />,
  parameters: {
    docs: {
      description: {
        story:
          'Com `noValidate` no `<form>`, enviar vazio mostra as mensagens das regras do react-hook-form em cada campo e leva o foco ao primeiro inválido. Sem `noValidate`, o navegador barra o envio antes do react-hook-form: os campos mostram a mensagem da validação nativa da lib ("Preencha este campo.", sem o balão), não a das regras.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }))
    // As mensagens vêm das regras do react-hook-form, cada uma num role="alert".
    await canvas.findByText("Informe o e-mail")
    const mensagens = canvas.getAllByRole("alert").map((el) => el.textContent)
    await expect(mensagens).toEqual([
      "Informe o e-mail",
      "Selecione um estado",
      "Informe a data de nascimento",
      "Deve ser maior que zero",
      "Você precisa aceitar os termos",
    ])
    const email = canvas.getByLabelText(/E-mail/)
    await expect(email).toHaveAttribute("aria-invalid", "true")
    await expect(email).toHaveFocus()
  },
}
