import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { EntityDeletionException } from '@shared/application/exceptions/entity-delete.exception';
import { DeleteProductUseCaseService } from './delete-product.use-case.service';

describe('DeleteProductUseCaseService', () => {
  let useCase: DeleteProductUseCaseService;
  let repository: IProductHttpRepository;

  beforeEach(() => {
    repository = {
      getAll: vi.fn(),
      existsById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        DeleteProductUseCaseService,
        { provide: IProductHttpRepository, useValue: repository },
      ],
    });

    useCase = TestBed.inject(DeleteProductUseCaseService);
  });

  it('deletes the product when the id exists', async () => {
    vi.mocked(repository.existsById).mockReturnValue(of(true));
    vi.mocked(repository.delete).mockReturnValue(of({ message: 'Product deleted' }));

    await expect(firstValueFrom(useCase.execute('pro'))).resolves.toEqual({
      message: 'Product deleted',
    });
    expect(repository.existsById).toHaveBeenCalledWith('pro');
    expect(repository.delete).toHaveBeenCalledWith('pro');
  });

  it('passes the delete response through unchanged', async () => {
    const response = { message: 'Deleted' };

    vi.mocked(repository.existsById).mockReturnValue(of(true));
    vi.mocked(repository.delete).mockReturnValue(of(response));

    await expect(firstValueFrom(useCase.execute('pro'))).resolves.toBe(response);
  });

  it('returns a not-found business error and does not delete when the id does not exist', async () => {
    vi.mocked(repository.existsById).mockReturnValue(of(false));

    await expect(firstValueFrom(useCase.execute('missing'))).rejects.toMatchObject({
      name: 'ProductNotFoundException',
      code: 'ENTITY_NOT_FOUND',
      message: 'No existe un producto con el ID missing.',
    });
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('maps an HTTP error from the existence check to an unexpected application error', async () => {
    const httpError = new HttpErrorResponse({
      status: 503,
      statusText: 'Service Unavailable',
      error: { message: 'Verification unavailable' },
    });

    vi.mocked(repository.existsById).mockReturnValue(throwError(() => httpError));

    await expect(firstValueFrom(useCase.execute('pro'))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Verification unavailable',
    });
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('maps a generic existence-check Error to an unexpected application error', async () => {
    vi.mocked(repository.existsById).mockReturnValue(
      throwError(() => new Error('Verification failed'))
    );

    await expect(firstValueFrom(useCase.execute('pro'))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Verification failed',
    });
  });

  it('maps a delete repository error to the deletion business error', async () => {
    const deleteError = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
      error: { message: 'Delete failed' },
    });

    vi.mocked(repository.existsById).mockReturnValue(of(true));
    vi.mocked(repository.delete).mockReturnValue(throwError(() => deleteError));

    await expect(firstValueFrom(useCase.execute('pro'))).rejects.toBeInstanceOf(
      EntityDeletionException
    );
    await expect(firstValueFrom(useCase.execute('pro'))).rejects.toMatchObject({
      name: 'EntityDeletionException',
      code: 'ENTITY_DELETION_FAILED',
      message: 'No se pudo eliminar la entidad.',
    });
  });
});
