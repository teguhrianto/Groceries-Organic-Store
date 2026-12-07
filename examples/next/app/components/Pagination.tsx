import Link from "next/link";

interface PaginationProps {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}

export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? (
        <Link className="pagination__arrow" href={hrefFor(page - 1)} rel="prev">
          <span aria-hidden="true">←</span>
          Previous
        </Link>
      ) : (
        <span className="pagination__arrow pagination__arrow--disabled" aria-disabled="true">
          <span aria-hidden="true">←</span>
          Previous
        </span>
      )}

      <div className="pagination__pages">
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <Link
            key={number}
            className="pagination__page"
            href={hrefFor(number)}
            aria-current={number === page ? "page" : undefined}
            aria-label={`Page ${number}`}
          >
            {number}
          </Link>
        ))}
      </div>

      {page < pageCount ? (
        <Link className="pagination__arrow" href={hrefFor(page + 1)} rel="next">
          Next
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span className="pagination__arrow pagination__arrow--disabled" aria-disabled="true">
          Next
          <span aria-hidden="true">→</span>
        </span>
      )}
    </nav>
  );
}
