import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { IProduct } from '@products/domain/model/product/Product.model';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';
import { ProductNotFoundException } from '@shared/application/exceptions/entity-not-found.exception';
import { UpdateProductUseCaseService } from './update-product.use-case.service';

describe('UpdateProductUseCaseService', () => {
  let useCase: UpdateProductUseCaseService;
  let repository: IProductHttpRepository;

  const product: IProduct = {
    id: 'pro',
    name: 'Updated product',
    description: 'Updated description',
    logo: 'https://example.com/updated-logo.png',
    dateRelease: new Date(2026, 1, 10),
    dateRevision: new Date(2027, 1, 10),
  };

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
        UpdateProductUseCaseService,
        { provide: IProductHttpRepository, useValue: repository },
      ],
    });

    useCase = TestBed.inject(UpdateProductUseCaseService);
  });

  it('updates the product when the id exists', async () => {
    const response: ISuccessfulApiResponse<IProduct> = {
      message: 'Product updated',
      data: product,
    };

    vi.mocked(repository.existsById).mockReturnValue(of(true));
    vi.mocked(repository.update).mockReturnValue(of(response));

    await expect(firstValueFrom(useCase.execute(product))).resolves.toEqual(response);
    expect(repository.existsById).toHaveBeenCalledWith(product.id);
    expect(repository.update).toHaveBeenCalledWith(product);
  });

  it('passes the update response through unchanged', async () => {
    const response: ISuccessfulApiResponse<IProduct> = {
      message: 'Updated',
      data: { ...product, name: 'Final product' },
    };

    vi.mocked(repository.existsById).mockReturnValue(of(true));
    vi.mocked(repository.update).mockReturnValue(of(response));

    await expect(firstValueFrom(useCase.execute(product))).resolves.toBe(response);
  });

  it('returns a not-found business error and does not update when the id does not exist', async () => {
    vi.mocked(repository.existsById).mockReturnValue(of(false));

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'ProductNotFoundException',
      code: 'ENTITY_NOT_FOUND',
      message: 'No existe un producto con el ID pro.',
    });
    expect(repository.existsById).toHaveBeenCalledWith(product.id);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('preserves an application exception emitted by the existence check', async () => {
    const notFoundError = new ProductNotFoundException('producto', product.id);

    vi.mocked(repository.existsById).mockReturnValue(
      throwError(() => notFoundError)
    );

    await expect(firstValueFrom(useCase.execute(product))).rejects.toBe(notFoundError);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('maps an HTTP error from the existence check to an unexpected application error', async () => {
    const httpError = new HttpErrorResponse({
      status: 503,
      statusText: 'Service Unavailable',
      error: { message: 'Verification unavailable' },
    });

    vi.mocked(repository.existsById).mockReturnValue(throwError(() => httpError));

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Verification unavailable',
    });
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('maps a generic Error from the existence check to an unexpected application error', async () => {
    vi.mocked(repository.existsById).mockReturnValue(
      throwError(() => new Error('Verification failed'))
    );

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Verification failed',
    });
  });

  it('maps an HTTP error from the update operation to an unexpected application error', async () => {
    const httpError = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
      error: { message: 'Update failed' },
    });

    vi.mocked(repository.existsById).mockReturnValue(of(true));
    vi.mocked(repository.update).mockReturnValue(throwError(() => httpError));

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Update failed',
    });
  });
});
