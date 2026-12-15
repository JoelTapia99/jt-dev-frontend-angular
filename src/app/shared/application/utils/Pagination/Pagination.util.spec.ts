import { describe, expect, it } from 'vitest';
import { Paginator } from './Pagination.util';

describe('Paginator', () => {
  it('starts with default pagination and no data', () => {
    const paginator = new Paginator<number>();

    expect(paginator.currentPage()).toBe(1);
    expect(paginator.pageSize()).toBe(5);
    expect(paginator.totalResults()).toBe(0);
    expect(paginator.totalPages()).toBe(0);
    expect(paginator.items()).toEqual([]);
    expect(paginator.statusMessage()).toBe('0 resultados de 0.');
    expect(paginator.totalItems()).toBe(0);
    expect(paginator.hasNextPage()).toBe(false);
    expect(paginator.hasPreviousPage()).toBe(false);
  });

  it('initializes with data and a custom page size', () => {
    const paginator = new Paginator([1, 2, 3], 2);

    expect(paginator.currentPage()).toBe(1);
    expect(paginator.pageSize()).toBe(2);
    expect(paginator.totalResults()).toBe(3);
    expect(paginator.totalPages()).toBe(2);
    expect(paginator.items()).toEqual([1, 2]);
  });

  it('slices items for the current page', () => {
    const paginator = new Paginator([1, 2, 3, 4, 5, 6], 2);
    paginator.setPage(2);

    expect(paginator.items()).toEqual([3, 4]);
  });

  it('replaces data with a copy and resets to the first page', () => {
    const source = [1, 2, 3];
    const paginator = new Paginator(source, 2);
    paginator.setPage(2);

    const replacement = [4, 5, 6, 7];
    paginator.setData(replacement, true);
    replacement.push(8);

    expect(paginator.currentPage()).toBe(1);
    expect(paginator.totalResults()).toBe(4);
    expect(paginator.items()).toEqual([4, 5]);
  });

  it('keeps the current page when setData does not reset pagination', () => {
    const paginator = new Paginator([1, 2, 3, 4, 5, 6], 2);
    paginator.setPage(2);

    paginator.setData([7, 8, 9, 10, 11, 12]);

    expect(paginator.currentPage()).toBe(2);
    expect(paginator.items()).toEqual([9, 10]);
  });

  it('clamps a requested page above the last page', () => {
    const paginator = new Paginator([1, 2, 3, 4, 5], 2);

    paginator.setPage(99);

    expect(paginator.currentPage()).toBe(3);
    expect(paginator.items()).toEqual([5]);
  });

  it('clamps a requested page below the first page', () => {
    const paginator = new Paginator([1, 2, 3], 2);

    paginator.setPage(-5);

    expect(paginator.currentPage()).toBe(1);
  });

  it('rejects fractional and non-integer page values', () => {
    const paginator = new Paginator([1, 2, 3], 2);

    expect(() => paginator.setPage(1.5)).toThrowError(
      new RangeError('Page must be an integer')
    );
  });

  it('rejects invalid page sizes', () => {
    const paginator = new Paginator([1, 2, 3]);

    expect(() => paginator.setPageSize(0)).toThrowError(
      new RangeError('Invalid page size')
    );
    expect(() => paginator.setPageSize(-1)).toThrowError(
      new RangeError('Invalid page size')
    );
    expect(() => paginator.setPageSize(1.5)).toThrowError(
      new RangeError('Invalid page size')
    );
  });

  it('rejects an invalid page size in the constructor', () => {
    expect(() => new Paginator([1, 2, 3], 0)).toThrowError(
      new RangeError('Invalid page size')
    );
  });

  it('navigates with next, previous, first, and last methods', () => {
    const paginator = new Paginator([1, 2, 3, 4, 5, 6], 2);

    paginator.nextPage();
    expect(paginator.currentPage()).toBe(2);
    expect(paginator.hasPreviousPage()).toBe(true);
    expect(paginator.hasNextPage()).toBe(true);

    paginator.nextPage();
    expect(paginator.currentPage()).toBe(3);
    expect(paginator.hasNextPage()).toBe(false);

    paginator.nextPage();
    expect(paginator.currentPage()).toBe(3);

    paginator.previousPage();
    expect(paginator.currentPage()).toBe(2);

    paginator.firstPage();
    expect(paginator.currentPage()).toBe(1);
    expect(paginator.hasPreviousPage()).toBe(false);

    paginator.lastPage();
    expect(paginator.currentPage()).toBe(3);
  });

  it('updates pagination when the page size changes', () => {
    const paginator = new Paginator([1, 2, 3, 4, 5, 6], 2);
    paginator.setPage(3);

    paginator.setPageSize(5);

    expect(paginator.pageSize()).toBe(5);
    expect(paginator.totalPages()).toBe(2);
    expect(paginator.currentPage()).toBe(2);
    expect(paginator.items()).toEqual([6]);
  });

  it('uses singular and plural status messages', () => {
    const single = new Paginator(['one'], 5);
    const multiple = new Paginator(['one', 'two'], 5);

    expect(single.statusMessage()).toBe('1 resultado de 1.');
    expect(multiple.statusMessage()).toBe('2 resultados de 2.');
  });

  it('returns zero total pages and no items for empty data', () => {
    const paginator = new Paginator<string>([], 5);

    expect(paginator.totalPages()).toBe(0);
    expect(paginator.items()).toEqual([]);
    paginator.lastPage();
    expect(paginator.currentPage()).toBe(1);
  });
});
