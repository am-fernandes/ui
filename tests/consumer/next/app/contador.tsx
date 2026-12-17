"use client"

import { Button, Typography } from "@amfernandesinc/ui"
import { useState } from "react"

export function Contador() {
  const [clicks, setClicks] = useState(0)
  return (
    <>
      <Button onClick={() => setClicks((n) => n + 1)}>Salvar</Button>
      <Typography>Cliques: {clicks}</Typography>
    </>
  )
}
