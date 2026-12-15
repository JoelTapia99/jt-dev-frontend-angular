import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';
import { IProduct } from '@products/domain/model/product/Product.model';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';
import { EntityAlreadyExistsException } from '@shared/application/exceptions/entity-already-exists.exception';
import { CreateProductUseCaseService } from './create-product.use-case.service';

describe('CreateProductUseCaseService', () => {
  let useCase: CreateProductUseCaseService;
  let repository: IProductHttpRepository;

  const product: IProduct = {
    id: 'pro',
    name: 'Valid product',
    description: 'Valid description',
    logo: 'https://example.com/logo.png',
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
        CreateProductUseCaseService,
        { provide: IProductHttpRepository, useValue: repository },
      ],
    });

    useCase = TestBed.inject(CreateProductUseCaseService);
  });

  it('creates the product when the id does not exist', async () => {
    const response: ISuccessfulApiResponse<IProduct> = {
      message: 'Product created',
      data: product,
    };

    vi.mocked(repository.existsById).mockReturnValue(of(false));
    vi.mocked(repository.create).mockReturnValue(of(response));

    await expect(firstValueFrom(useCase.execute(product))).resolves.toEqual(response);
    expect(repository.existsById).toHaveBeenCalledWith(product.id);
    expect(repository.create).toHaveBeenCalledWith(product);
  });

  it('returns the duplicate-id business error and does not create the product', async () => {
    vi.mocked(repository.existsById).mockReturnValue(of(true));

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'EntityAlreadyExistsException',
      code: 'ENTITY_ALREADY_EXISTS',
      message: 'Ya existe un producto con el ID pro.',
    });
    expect(repository.existsById).toHaveBeenCalledWith(product.id);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('passes the create response through unchanged', async () => {
    const response: ISuccessfulApiResponse<IProduct> = {
      message: 'Created',
      data: { ...product, name: 'Updated product' },
    };

    vi.mocked(repository.existsById).mockReturnValue(of(false));
    vi.mocked(repository.create).mockReturnValue(of(response));

    await expect(firstValueFrom(useCase.execute(product))).resolves.toBe(response);
  });

  it('maps an HTTP error from the existence check to an unexpected application error', async () => {
    const httpError = new HttpErrorResponse({
      status: 503,
      statusText: 'Service Unavailable',
      error: { message: 'Verification unavailable' },
    });

    vi.mocked(repository.existsById).mockReturnValue(
      throwError(() => httpError)
    );

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Verification unavailable',
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('maps an HTTP error from product creation to an unexpected application error', async () => {
    const httpError = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
      error: { message: 'Creation failed' },
    });

    vi.mocked(repository.existsById).mockReturnValue(of(false));
    vi.mocked(repository.create).mockReturnValue(
      throwError(() => httpError)
    );

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Creation failed',
    });
  });

  it('maps a generic Error to an unexpected application error', async () => {
    vi.mocked(repository.existsById).mockReturnValue(
      throwError(() => new Error('Repository failed'))
    );

    await expect(firstValueFrom(useCase.execute(product))).rejects.toMatchObject({
      name: 'UnexpectedApplicationException',
      code: 'UNEXPECTED_ERROR',
      message: 'Repository failed',
    });
  });

  it('preserves an application exception emitted by a repository', async () => {
    const existingError = new EntityAlreadyExistsException('producto', product.id);

    vi.mocked(repository.existsById).mockReturnValue(
      throwError(() => existingError)
    );

    await expect(firstValueFrom(useCase.execute(product))).rejects.toBe(existingError);
  });
});
