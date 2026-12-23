import { ChevronDown, ExternalLink, Pencil } from '../../shared/icons.tsx'
import { useItems } from '../../shared/db/items.ts'
import { plural, safeLink } from '../../shared/text.ts'
import { Empty, Section } from '../../shared/ui.tsx'
import { useDialogs } from '../../shared/useDialogs.ts'

export function RecipesTab() {
  const recipes = useItems('recipe')
  const { open, create } = useDialogs()
  if (!recipes) return null
  if (recipes.length === 0) {
    return (
      <Empty title="Seu caderno de receitas" text="Escreva os ingredientes e os passos, um por linha.">
        <button type="button" onClick={() => create('recipe')} className="button button-primary">
          Adicionar receita
        </button>
      </Empty>
    )
  }
  return (
    <Section title="Receitas" onAdd={() => create('recipe')}>
      <ul className="grid items-start gap-3 lg:grid-cols-2">
        {recipes
          .toSorted((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
          .map((recipe) => {
            const link = safeLink(recipe.link)
            return (
              <li key={recipe.id} className="card p-0!">
                <details className="group">
                  <summary className="flex min-h-15 cursor-pointer list-none items-center gap-3 rounded-[inherit] p-4 md:px-6 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg leading-tight font-bold wrap-anywhere">{recipe.name}</span>
                      <span className="text-sm text-muted">{[recipe.minutes && `${recipe.minutes} min`, recipe.servings && plural(recipe.servings, 'porção', 'porções')].filter(Boolean).join(', ')}</span>
                    </span>
                    <ChevronDown size={20} aria-hidden className="shrink-0 text-muted group-open:rotate-180" />
                  </summary>
                  <div className="grid gap-4 px-4 pb-4 md:px-6 md:pb-6">
                    {recipe.ingredients.length > 0 && (
                      <div>
                        <h3 className="mb-1 font-semibold">Ingredientes</h3>
                        <ul className="list-disc pl-5">
                          {recipe.ingredients.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {recipe.steps.length > 0 && (
                      <div>
                        <h3 className="mb-1 font-semibold">Modo de fazer</h3>
                        <ol className="grid list-decimal gap-1.5 pl-5">
                          {recipe.steps.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => open(recipe.id)} className="button">
                        <Pencil size={18} aria-hidden />
                        Editar
                      </button>
                      {link && (
                        <a href={link} target="_blank" rel="noopener noreferrer" className="button">
                          <ExternalLink size={18} aria-hidden />
                          Abrir o site
                        </a>
                      )}
                    </div>
                  </div>
                </details>
              </li>
            )
          })}
      </ul>
    </Section>
  )
}
