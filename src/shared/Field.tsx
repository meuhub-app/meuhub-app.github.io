import { useId, type ReactNode } from 'react'

interface FieldProps {
  label: string
  hint?: string
  children: (id: string) => ReactNode
}

/** Rótulo, campo e dica ligados pelo mesmo id. */
export function Field({ label, hint, children }: FieldProps) {
  const id = useId()
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children(id)}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
