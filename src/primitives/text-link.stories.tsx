import type { Meta, StoryObj } from "@storybook/react-vite"

import { frame } from "../../.storybook/frame"
import { Stack } from "./stack"
import { TextLink } from "./text-link"
import { Typography } from "./typography"

const meta: Meta<typeof TextLink> = {
  title: "Primitives/TextLink",
  component: TextLink,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Link **dentro de texto**: uma frase, uma célula, uma descrição. Herda o tamanho do texto em volta, é sempre sublinhado (a cor sozinha não basta, WCAG 1.4.1) e engrossa o traço no hover.",
          "",
          "- Um caminho (`/propostas/12`) passa pelo `renderLink` do `UIProvider`: o roteador navega sem recarregar.",
          '- Um endereço de outro site (`https://…`, `//…`) abre em nova aba, com o ícone ↗ e "(abre em nova aba)" para leitor de tela. `external={false}` para um endereço absoluto do próprio app: vira um link simples, na mesma aba.',
          "- `mailto:` e `tel:` são links simples.",
          "- Um protocolo inseguro (`javascript:`, `vbscript:`, `file:`…) é descartado: o texto aparece sem link.",
          "",
          "Para uma ação com cara de botão (chamada para ação, toolbar), use `Button` com `href`. Para uma linha inteira clicável numa lista, `List` com `href`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    href: {
      control: "text",
      description:
        "Para onde o link leva. Um caminho passa pelo `renderLink` do `UIProvider`; um protocolo inseguro é descartado e o texto aparece sem link.",
      table: { type: { summary: "string" } },
    },
    children: {
      control: "text",
      description: 'As palavras do link, dentro da frase ("veja o [contrato]").',
      table: { type: { summary: "ReactNode" } },
    },
    external: {
      control: "boolean",
      description:
        'Abre em nova aba, com o ícone ↗ e "(abre em nova aba)" para o leitor de tela. Sem a prop, um endereço de outro site (`https://…`, `//…`, lido como o navegador lê) abre em nova aba; um caminho, `#…` ou `?…` fica no app. `false` para um endereço absoluto do próprio app.',
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true num endereço de outro site, false nos outros" },
      },
    },
    labels: {
      control: "object",
      description:
        "Textos para o leitor de tela: `newTab`, lido depois do texto de um link que abre em nova aba. Os padrões estão em `defaultTextLinkLabels`; `labels.textLink` no `UIProvider` troca no app todo.",
      table: {
        type: { summary: "Partial<TextLinkLabels>" },
        defaultValue: { summary: '{ newTab: "(abre em nova aba)" }' },
      },
    },
  },
  args: { href: "/propostas/12", children: "proposta 12" },
}

export default meta
type Story = StoryObj<typeof TextLink>

export const Playground: Story = {
  render: (args) => (
    <Typography>
      A venda depende da <TextLink {...args} /> assinada pelo cliente.
    </Typography>
  ),
}

export const InText: Story = {
  decorators: [frame({ maxWidth: "65ch" })],
  render: () => (
    <Stack>
      <Typography>
        O contrato segue o modelo da{" "}
        <TextLink href="/modelos/compra-e-venda">compra e venda</TextLink>, com as cláusulas da{" "}
        <TextLink href="https://www.planalto.gov.br/ccivil_03/leis/l4591.htm">Lei 4.591</TextLink>.
      </Typography>
      <Typography variant="caption" tone="muted">
        Dúvidas: <TextLink href="mailto:juridico@exemplo.com">juridico@exemplo.com</TextLink> ou{" "}
        <TextLink href="tel:+551133334444">(11) 3333-4444</TextLink>.
      </Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "No corpo e na legenda: o link herda o tamanho e o ícone ↗ acompanha a linha. O endereço externo abre em nova aba; e-mail e telefone, não.",
      },
    },
  },
}
