import { UIProvider } from "@amfernandesinc/ui"
import { themeInitScript } from "@amfernandesinc/ui/lib/theme-init-script"
import type { Metadata } from "next"
import type * as React from "react"
import "./globals.css"

export const metadata: Metadata = { title: "AMF UI no Next.js" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: o script de tema da lib, como a skill ensina */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
      </head>
      <body>
        <UIProvider>{children}</UIProvider>
      </body>
    </html>
  )
}
