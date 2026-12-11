import { type Page, expect, test } from "@playwright/test"

import { expectNoA11yViolations } from "./a11y"

const story = (id: string) => `/iframe.html?id=${id}&viewMode=story`

/** Opens a story and waits for it: the first one of a run waits for Storybook to build it. */
async function gotoStory(page: Page, id: string) {
  await page.goto(story(id))
  await page.getByRole("button", { name: "Enviar" }).waitFor({ timeout: 15_000 })
}

test.describe("Formulário com react-hook-form", () => {
  test("enviar vazio mostra as mensagens da lib, não o balão do navegador", async ({ page }) => {
    await gotoStory(page, "form-integration-rhf-form--default")
    const form = page.locator("form")
    // noValidate é o que deixa a regra do react-hook-form chegar ao campo
    await expect(form).toHaveJSProperty("noValidate", true)

    await page.getByRole("button", { name: "Enviar" }).click()

    await expect(page.getByRole("alert")).toHaveText([
      "Informe o e-mail",
      "Selecione um estado",
      "Informe a data de nascimento",
      "Deve ser maior que zero",
      "Você precisa aceitar os termos",
    ])
    const email = page.getByLabel(/E-mail/)
    await expect(email).toHaveAttribute("aria-invalid", "true")
    await expect(email).toBeFocused()
  })

  test("corrigir um campo tira o erro só dele", async ({ page }) => {
    await gotoStory(page, "form-integration-rhf-form--default")
    await page.getByRole("button", { name: "Enviar" }).click()
    await expect(page.getByText("Informe o e-mail")).toBeVisible()

    const email = page.getByLabel(/E-mail/)
    await email.fill("ana.souza@exemplo.com.br")
    await email.blur()

    await expect(page.getByText("Informe o e-mail")).toHaveCount(0)
    await expect(email).not.toHaveAttribute("aria-invalid", "true")
    await expect(page.getByText("Informe a data de nascimento")).toBeVisible()
  })

  test("e-mail malformado mostra a mensagem de formato", async ({ page }) => {
    await gotoStory(page, "form-integration-rhf-form--default")
    const email = page.getByLabel(/E-mail/)
    await email.fill("ana@")
    await email.blur()
    await expect(page.getByText("Formato de e-mail inválido")).toBeVisible()
  })
})

test.describe("Formulário nativo, sem noValidate", () => {
  const STORY = "form-integration-native-form--default"

  test("o navegador barra o envio e a mensagem dele aparece no campo, sem o balão", async ({
    page,
  }) => {
    await gotoStory(page, STORY)
    // O balão só aparece num `invalid` não cancelado.
    await page.evaluate(() => {
      const w = window as unknown as { cancelled: boolean[] }
      w.cancelled = []
      window.addEventListener(
        "invalid",
        (event) => setTimeout(() => w.cancelled.push(event.defaultPrevented)),
        true,
      )
    })
    await page.getByRole("button", { name: "Enviar" }).click()

    const alerts = page.getByRole("alert")
    await expect(alerts).toHaveCount(5)
    for (const text of await alerts.allTextContents()) expect(text.trim()).not.toBe("")
    const nome = page.getByRole("textbox", { name: "Nome" })
    await expect(nome).toBeFocused()
    await expect(nome).toHaveAttribute("aria-invalid", "true")
    const cancelled = await page.evaluate(
      () => (window as unknown as { cancelled: boolean[] }).cancelled,
    )
    expect(cancelled.length).toBeGreaterThanOrEqual(5)
    expect(cancelled.every(Boolean)).toBe(true)
    await expectNoA11yViolations(page, "#storybook-root")
  })

  test("a mensagem some quando o valor fica válido, e o formulário é enviado", async ({ page }) => {
    await gotoStory(page, STORY)
    await page.getByRole("button", { name: "Enviar" }).click()
    await expect(page.getByRole("alert")).toHaveCount(5)

    await page.getByRole("textbox", { name: "Nome" }).fill("Ana Souza")
    await expect(page.getByRole("alert")).toHaveCount(4)
    await page.getByRole("textbox", { name: "E-mail" }).fill("ana@exemplo.com.br")
    await page.getByRole("combobox", { name: "UF" }).click()
    await page.getByRole("option", { name: "Bahia" }).click()
    await page.getByRole("combobox", { name: "Cidade" }).click()
    await page.getByRole("option", { name: "Salvador" }).click()
    await page.getByRole("checkbox", { name: "Li e aceito os termos" }).click()
    await expect(page.getByRole("alert")).toHaveCount(0)

    await page.getByRole("button", { name: "Enviar" }).click()
    await expect(page.getByText("Enviado: Ana Souza, ana@exemplo.com.br, BA")).toBeVisible()
  })
})
