import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Pagination({
  page,
  pageSize,
  count,
  basePath,
  params,
}: {
  page: number;
  pageSize: number;
  count: number;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  if (totalPages <= 1) {
    return null;
  }

  function href(target: number) {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value) {
        search.set(key, value);
      }
    }

    search.set("page", String(target));

    return `${basePath}?${search.toString()}`;
  }

  return (
    <div className="text-text-secondary flex items-center justify-between gap-3 text-sm">
      <span>
        Página {page} de {totalPages} · {count} registro(s)
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={href(page - 1)}>Anterior</Link>
          </Button>
        ) : null}
        {page < totalPages ? (
          <Button asChild variant="outline" size="sm">
            <Link href={href(page + 1)}>Siguiente</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
