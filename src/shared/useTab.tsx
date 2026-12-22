import { Link, useSearchParams } from 'react-router'

/** Partes de um módulo, guardadas no endereço. A primeira é a que abre. */
export function useTab<T extends string>(tabs: Record<T, string>) {
  const [params] = useSearchParams()
  const asked = params.get('aba') ?? ''
  const current = (Object.hasOwn(tabs, asked) ? asked : Object.keys(tabs)[0]) as T
  const nav = (
    <nav aria-label="Partes" className="tabs mt-4">
      {(Object.keys(tabs) as T[]).map((id) => (
        <Link
          key={id}
          to={{ search: `?aba=${id}` }}
          replace
          aria-current={id === current ? 'page' : undefined}
          // No celular nem todas cabem: a aberta precisa estar à vista.
          ref={(link) => {
            if (id === current) link?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          }}
          className="tab"
        >
          {tabs[id]}
        </Link>
      ))}
    </nav>
  )
  return [current, nav] as const
}
