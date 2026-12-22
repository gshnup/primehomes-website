import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getNextProject, selectRelatedProject, sortProjects } from '../src/utils/projects.ts';

const sample = [
  { id: 'alpha', data: { featured: false, year: 2022, coverImage: 'a.jpg' } },
  { id: 'zeta', data: { featured: true, year: 2023, relatedService: 'residential', coverImage: 'z.jpg' } },
  { id: 'beta', data: { featured: false, year: 2026, relatedService: 'design-planning', coverImage: 'b.jpg' } },
  { id: 'gamma', data: { featured: true, year: 2026, coverImage: 'g.jpg' } },
  { id: 'delta', data: { featured: false, year: 2026, relatedService: 'design-planning' } },
];

describe('project ordering and fallback helpers', () => {
  it('sorts projects deterministically regardless of input order', () => {
    const order1 = sortProjects(sample).map((p) => p.id);
    const order2 = sortProjects([...sample].reverse()).map((p) => p.id);
    assert.deepEqual(order1, ['gamma', 'zeta', 'delta', 'beta', 'alpha']);
    assert.deepEqual(order1, order2);
  });

  it('navigates cyclically and handles empty or single-project collections', () => {
    const sorted = sortProjects(sample);
    assert.equal(getNextProject(sorted, 'gamma')?.id, 'zeta');
    assert.equal(getNextProject(sorted, 'alpha')?.id, 'gamma');
    assert.equal(getNextProject(sorted, 'missing'), null);
    assert.equal(getNextProject([sample[0]], sample[0].id), null);
    assert.equal(getNextProject([], 'alpha'), null);
  });

  it('preserves preferred entry and falls back safely when missing', () => {
    const preferred = sample[0];
    assert.equal(selectRelatedProject(preferred, sample, 'design-planning')?.id, 'alpha');
    assert.equal(selectRelatedProject(undefined, sample, 'design-planning')?.id, 'beta');
    assert.equal(selectRelatedProject(undefined, sample, 'commercial')?.id, 'gamma');
    assert.equal(selectRelatedProject(undefined, [], 'design-planning'), null);
  });
});
