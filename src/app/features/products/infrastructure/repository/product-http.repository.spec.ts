import {
  HttpErrorResponse,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { firstValueFrom } from 'rxjs';
import { IProduct } from '@products/domain/model/product/Product.model';
import { ProductDto } from '@products/infrastructure/dto/Product.dto';
import { environment } from '../../../../../environments/environment';
import { ProductHttpRepository } from './product-http.repository';

describe('ProductHttpRepository', () => {
  let repository: ProductHttpRepository;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductHttpRepository,
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });

    repository = TestBed.inject(ProductHttpRepository);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  function createProduct(): IProduct {
    return {
      id: 'pro',
      name: 'Valid product',
      description: 'Valid description',
      logo: 'https://example.com/logo.png',
      dateRelease: new Date(2026, 1, 10),
      dateRevision: new Date(2027, 1, 10),
    };
  }

  function createDto(): ProductDto {
    return {
      id: 'pro',
      name: 'Valid product',
      description: 'Valid description',
      logo: 'https://example.com/logo.png',
      date_release: '2026-02-10',
      date_revision: '2027-02-10',
    };
  }

  it('gets all products and maps DTO data to domain models', async () => {
    const responsePromise = firstValueFrom(repository.getAll());
    const request = httpTestingController.expectOne('api/bp/products');

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);

    request.flush({
      message: 'Products retrieved',
      data: [createDto()],
    });

    await expect(responsePromise).resolves.toEqual({
      message: 'Products retrieved',
      data: [
        {
          id: 'pro',
          name: 'Valid product',
          description: 'Valid description',
          logo: 'https://example.com/logo.png',
          dateRelease: new Date(2026, 1, 10),
          dateRevision: new Date(2027, 1, 10),
        },
      ],
    });
  });

  it('maps an empty product list without changing the API response', async () => {
    const responsePromise = firstValueFrom(repository.getAll());
    const request = httpTestingController.expectOne('api/bp/products');

    request.flush({ message: 'No products', data: [] });

    await expect(responsePromise).resolves.toEqual({
      message: 'No products',
      data: [],
    });
  });

  it('maps null DTO dates to null domain dates', async () => {
    const responsePromise = firstValueFrom(repository.getAll());
    const request = httpTestingController.expectOne('api/bp/products');

    request.flush({
      message: 'Products retrieved',
      data: [{ ...createDto(), date_release: null, date_revision: null }],
    });

    await expect(responsePromise).resolves.toEqual({
      message: 'Products retrieved',
      data: [
        {
          id: 'pro',
          name: 'Valid product',
          description: 'Valid description',
          logo: 'https://example.com/logo.png',
          dateRelease: null,
          dateRevision: null,
        },
      ],
    });
  });

  it('creates a product and sends its mapped DTO', async () => {
    const product = createProduct();
    const responsePromise = firstValueFrom(repository.create(product));
    const request = httpTestingController.expectOne('api/bp/products');

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);
    expect(request.request.body).toEqual(createDto());

    request.flush({
      message: 'Product created',
      data: createDto(),
    });

    await expect(responsePromise).resolves.toEqual({
      message: 'Product created',
      data: {
        id: 'pro',
        name: 'Valid product',
        description: 'Valid description',
        logo: 'https://example.com/logo.png',
        dateRelease: new Date(2026, 1, 10),
        dateRevision: new Date(2027, 1, 10),
      },
    });
  });

  it('updates a product using its id and sends its mapped DTO', async () => {
    const product = createProduct();
    const responsePromise = firstValueFrom(repository.update(product));
    const request = httpTestingController.expectOne('api/bp/products/pro');

    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);
    expect(request.request.body).toEqual(createDto());

    request.flush({
      message: 'Product updated',
      data: createDto(),
    });

    await expect(responsePromise).resolves.toEqual({
      message: 'Product updated',
      data: {
        id: 'pro',
        name: 'Valid product',
        description: 'Valid description',
        logo: 'https://example.com/logo.png',
        dateRelease: new Date(2026, 1, 10),
        dateRevision: new Date(2027, 1, 10),
      },
    });
  });

  it('deletes a product by id and returns the API message', async () => {
    const responsePromise = firstValueFrom(repository.delete('pro'));
    const request = httpTestingController.expectOne('api/bp/products/pro');

    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('authorId')).toBe(environment.authorId);

    request.flush({ message: 'Product deleted' });

    await expect(responsePromise).resolves.toEqual({
      message: 'Product deleted',
    });
  });

  it('checks whether a product id exists', async () => {
    const responsePromise = firstValueFrom(repository.existsById('pro'));
    const request = httpTestingController.expectOne(
      'api/bp/products/verification/pro'
    );

    expect(request.request.method).toBe('GET');

    request.flush(true);

    await expect(responsePromise).resolves.toBe(true);
  });

  it('preserves a false exists-by-id response', async () => {
    const responsePromise = firstValueFrom(repository.existsById('missing'));
    const request = httpTestingController.expectOne(
      'api/bp/products/verification/missing'
    );

    request.flush(false);

    await expect(responsePromise).resolves.toBe(false);
  });

  it('passes through get-all HTTP errors', async () => {
    const responsePromise = firstValueFrom(repository.getAll());
    const request = httpTestingController.expectOne('api/bp/products');

    request.flush(
      { message: 'Server unavailable' },
      { status: 503, statusText: 'Service Unavailable' }
    );

    await expect(responsePromise).rejects.toBeInstanceOf(HttpErrorResponse);
  });

  it('passes through exists-by-id HTTP errors', async () => {
    const responsePromise = firstValueFrom(repository.existsById('pro'));
    const request = httpTestingController.expectOne(
      'api/bp/products/verification/pro'
    );

    request.flush(
      { message: 'Not found' },
      { status: 404, statusText: 'Not Found' }
    );

    await expect(responsePromise).rejects.toBeInstanceOf(HttpErrorResponse);
  });
});
