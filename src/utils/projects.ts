export interface SortableProject {
  id: string;
  data: {
    featured: boolean;
    year: number;
    relatedService?: string;
    coverImage?: unknown;
  };
}

/**
 * Deterministic ordering aligned with the /projects editorial grid:
 * featured entries first, then completion year descending, then id descending.
 */
export function sortProjects<T extends SortableProject>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => {
    const featuredDiff = Number(Boolean(b.data.featured)) - Number(Boolean(a.data.featured));
    if (featuredDiff !== 0) return featuredDiff;
    const yearDiff = b.data.year - a.data.year;
    if (yearDiff !== 0) return yearDiff;
    return b.id.localeCompare(a.id);
  });
}

/**
 * Returns the next project in a sorted cycle, or null when fewer than 2 projects exist.
 */
export function getNextProject<T extends SortableProject>(
  sortedProjects: readonly T[],
  currentId: string
): T | null {
  if (sortedProjects.length <= 1) return null;
  const currentIndex = sortedProjects.findIndex((p) => p.id === currentId);
  if (currentIndex === -1) return null;
  return sortedProjects[(currentIndex + 1) % sortedProjects.length];
}

/**
 * Resolves a preferred project entry by slug, falling back deterministically
 * to a project matching the requested service, then the top sorted project.
 */
export function selectRelatedProject<T extends SortableProject>(
  preferred: T | undefined,
  allProjects: readonly T[],
  serviceSlug: string
): T | null {
  if (preferred) return preferred;
  const sorted = sortProjects(allProjects);
  if (sorted.length === 0) return null;
  return (
    sorted.find((p) => p.data.relatedService === serviceSlug && Boolean(p.data.coverImage)) ??
    sorted.find((p) => p.data.relatedService === serviceSlug) ??
    sorted.find((p) => Boolean(p.data.coverImage)) ??
    sorted[0]
  );
}
