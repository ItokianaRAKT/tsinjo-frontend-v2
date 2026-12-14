import { Icon } from '../../ui/Icon'

interface ExplorerPaginationProps {
  page: number
  hasNext: boolean
  onPage: (page: number) => void
}

/** Pagination sans total : l'API renvoie un élément de plus quand une page suivante existe. */
export function ExplorerPagination({ page, hasNext, onPage }: ExplorerPaginationProps) {
  if (!hasNext && page <= 1) return null
  const lastPage = page + (hasNext ? 1 : 0)
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" aria-label="Page précédente" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <Icon name="chevron-left" />
      </button>
      {Array.from({ length: lastPage }, (_, index) => index + 1).map((number) => (
        <button
          type="button"
          key={number}
          className={page === number ? 'active' : ''}
          aria-current={page === number ? 'page' : undefined}
          onClick={() => onPage(number)}
        >
          {number}
        </button>
      ))}
      <button type="button" aria-label="Page suivante" disabled={!hasNext} onClick={() => onPage(page + 1)}>
        <Icon name="chevron-right" />
      </button>
    </nav>
  )
}
