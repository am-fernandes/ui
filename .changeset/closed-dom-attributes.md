---
"@amfernandesinc/ui": minor
---

**Os atributos HTML que um componente aceita viram uma lista fechada.** Até aqui cada componente herdava todos os atributos do React menos `className` e `style`. Agora herda só: `id`, `title`, `lang`, `dir`, `translate`, `role`, `tabIndex`, `autoFocus`, `accessKey`, `draggable`, `aria-*`, `data-*` e os eventos `on*`. Um campo soma os de formulário (`name`, `value`, `placeholder`, `autoComplete`, `inputMode`, `maxLength`, `pattern`, `required`, `disabled`…) e um botão soma `type`, `name`, `value` e `form*`. Poucos componentes têm um extra: `Textarea` aceita `rows`; `Image`, `alt`, `width`, `height`, `crossOrigin`, `referrerPolicy` e `fetchPriority`; `Video`, `controls`, `autoPlay`, `muted`, `loop` e `playsInline`.

**Quebra:** saem dos tipos `hidden`, `contentEditable`, `dangerouslySetInnerHTML`, `popover`, `part`, `slot`, `inert`, `color`, `nonce`, os atributos RDFa e de microdados, `width`/`height` de inputs e de `Video`, `cols`/`wrap` de `Textarea`, `type`/`start`/`reversed` de `Timeline`, `type` de `Checkbox`/`Switch`/`Toggle`, `name` de `Toggle` e os atributos SVG de `Sparkline`. Em runtime, `dangerouslySetInnerHTML`, `contentEditable`, `popover`, `part`, `exportparts` e `is` também são descartados. Para esconder um componente, não o renderize.
