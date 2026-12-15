import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IProduct } from '@products/domain/model/product/Product.model';
import { ProductStore } from '@products/presentation/stores/product/product.store';
import { SpinnerService } from '@shared/presentation/services/spinner/spinner.service';
import { ApplicationErrorService } from '@shared/presentation/services/application-error/application-error.service';
import { EntityAlreadyExistsException } from '@shared/application/exceptions/entity-already-exists.exception';
import { ProductNotFoundException } from '@shared/application/exceptions/entity-not-found.exception';
import { PRODUCT_FORM_KEYS } from '@products/presentation/enums/product-form-keys.enum';
import { ProductDetailsComponent } from './product-details.component';

describe('ProductDetailsComponent', () => {
  let fixture: ComponentFixture<ProductDetailsComponent>;
  let component: ProductDetailsComponent;
  let productStore: {
    getById: ReturnType<typeof vi.fn>;
    createProduct: ReturnType<typeof vi.fn>;
    updateProduct: ReturnType<typeof vi.fn>;
  };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let applicationErrorService: { clear: ReturnType<typeof vi.fn> };
  let routeId: string | null;

  const product: IProduct = {
    id: 'pro',
    name: 'Valid product',
    description: 'Valid description',
    logo: 'https://example.com/logo.png',
    dateRelease: new Date(2026, 1, 10),
    dateRevision: new Date(2027, 1, 10),
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 12));
    routeId = null;
    productStore = {
      getById: vi.fn(),
      createProduct: vi.fn(),
      updateProduct: vi.fn(),
    };
    router = {
      navigate: vi.fn().mockResolvedValue(true),
    };
    applicationErrorService = {
      clear: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [ProductDetailsComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: () => ({
            snapshot: {
              paramMap: convertToParamMap(
                routeId ? { id: routeId } : {}
              ),
            },
          }),
        },
        { provide: Router, useValue: router },
        { provide: ProductStore, useValue: productStore },
        {
          provide: SpinnerService,
          useValue: { visible: signal(false) },
        },
        {
          provide: ApplicationErrorService,
          useValue: applicationErrorService,
        },
      ],
    });
  });

  afterEach(() => {
    fixture?.destroy();
    vi.useRealTimers();
  });

  function createFixture(): void {
    fixture = TestBed.createComponent(ProductDetailsComponent);
    component = fixture.componentInstance;
  }

  function fillValidForm(): void {
    component.form.setValue({
      [PRODUCT_FORM_KEYS.id]: 'pro',
      [PRODUCT_FORM_KEYS.name]: 'Valid product',
      [PRODUCT_FORM_KEYS.description]: 'Valid description',
      [PRODUCT_FORM_KEYS.logo]: 'https://example.com/logo.png',
      [PRODUCT_FORM_KEYS.dateRelease]: '2026-02-10',
      [PRODUCT_FORM_KEYS.dateRevision]: '2027-02-10',
    });
  }

  it('initializes a create form with the expected fields and validators', () => {
    createFixture();
    fixture.detectChanges();

    expect(component.isUpdateMode()).toBe(false);
    expect(component.form.controls[PRODUCT_FORM_KEYS.id].enabled).toBe(true);
    expect(component.form.getRawValue()).toEqual({
      [PRODUCT_FORM_KEYS.id]: '',
      [PRODUCT_FORM_KEYS.name]: '',
      [PRODUCT_FORM_KEYS.description]: '',
      [PRODUCT_FORM_KEYS.logo]: '',
      [PRODUCT_FORM_KEYS.dateRelease]: '',
      [PRODUCT_FORM_KEYS.dateRevision]: '',
    });
  });

  it('renders create mode title and submit label', () => {
    createFixture();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe(
      'Formulario de Registro'
    );
    expect(fixture.nativeElement.querySelector('button[type="submit"]').textContent.trim()).toBe(
      'Enviar'
    );
  });

  it('loads a selected product and initializes update mode', () => {
    routeId = 'pro';
    productStore.getById.mockReturnValue(product);
    createFixture();
    fixture.detectChanges();

    expect(component.isUpdateMode()).toBe(true);
    expect(component.form.controls[PRODUCT_FORM_KEYS.id].disabled).toBe(true);
    expect(component.form.controls[PRODUCT_FORM_KEYS.name].value).toBe(
      'Valid product'
    );
    expect(component.form.controls[PRODUCT_FORM_KEYS.dateRelease].value).toBe(
      '2026-02-10'
    );
  });

  it('renders update mode title', () => {
    routeId = 'pro';
    productStore.getById.mockReturnValue(product);
    createFixture();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe(
      'Formulario de Edición'
    );
  });

  it('navigates to the product list when an update id does not exist', () => {
    routeId = 'missing';
    productStore.getById.mockReturnValue(undefined);
    createFixture();
    fixture.detectChanges();

    expect(router.navigate).toHaveBeenCalledWith(['/productsList']);
  });

  it('does not submit an invalid form', () => {
    createFixture();
    fixture.detectChanges();

    component.submitForm();

    expect(component.form.touched).toBe(true);
    expect(productStore.createProduct).not.toHaveBeenCalled();
    expect(productStore.updateProduct).not.toHaveBeenCalled();
  });

  it('trims form values and creates a product', () => {
    createFixture();
    fixture.detectChanges();
    component.form.setValue({
      [PRODUCT_FORM_KEYS.id]: '  pro  ',
      [PRODUCT_FORM_KEYS.name]: '  Valid product  ',
      [PRODUCT_FORM_KEYS.description]: '  Valid description  ',
      [PRODUCT_FORM_KEYS.logo]: '  https://example.com/logo.png  ',
      [PRODUCT_FORM_KEYS.dateRelease]: '2026-02-10',
      [PRODUCT_FORM_KEYS.dateRevision]: '2027-02-10',
    });
    productStore.createProduct.mockReturnValue(
      of({ message: 'Created', data: product })
    );

    component.submitForm();

    expect(productStore.createProduct).toHaveBeenCalledOnce();
    expect(productStore.createProduct.mock.calls[0][0]).toMatchObject({
      id: 'pro',
      name: 'Valid product',
      description: 'Valid description',
      logo: 'https://example.com/logo.png',
      dateRelease: new Date(2026, 1, 10),
      dateRevision: new Date(2027, 1, 10),
    });
    expect(applicationErrorService.clear).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/productsList']);
  });

  it('updates a product in update mode', () => {
    routeId = 'pro';
    productStore.getById.mockReturnValue(product);
    createFixture();
    fixture.detectChanges();
    fillValidForm();
    productStore.updateProduct.mockReturnValue(
      of({ message: 'Updated', data: product })
    );

    component.submitForm();

    expect(productStore.updateProduct).toHaveBeenCalledOnce();
    expect(productStore.createProduct).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/productsList']);
  });

  it('shows and clears the duplicate-id business error', () => {
    createFixture();
    fixture.detectChanges();
    fillValidForm();
    const duplicateError = new EntityAlreadyExistsException('producto', 'pro');

    productStore.createProduct.mockReturnValue(throwError(() => duplicateError));

    component.submitForm();

    expect(component.idBusinessErrorMessage()).toBe('El id ya existe');
    expect(component.form.controls[PRODUCT_FORM_KEYS.id].touched).toBe(true);
    expect(applicationErrorService.clear).toHaveBeenCalled();

    productStore.createProduct.mockReturnValue(
      of({ message: 'Created', data: product })
    );
    component.submitForm();
    expect(component.idBusinessErrorMessage()).toBe('');
  });

  it('shows the missing-id business error', () => {
    routeId = 'missing';
    productStore.getById.mockReturnValue(product);
    createFixture();
    fixture.detectChanges();
    fillValidForm();
    const notFoundError = new ProductNotFoundException('producto', 'missing');

    productStore.updateProduct.mockReturnValue(throwError(() => notFoundError));

    component.submitForm();

    expect(component.idBusinessErrorMessage()).toBe(
      'El id no existe, refresca la pagina'
    );
  });

  it('ignores non-ApplicationException submission errors', () => {
    createFixture();
    fixture.detectChanges();
    fillValidForm();
    productStore.createProduct.mockReturnValue(
      throwError(() => new Error('Unexpected'))
    );

    component.submitForm();

    expect(component.idBusinessErrorMessage()).toBe('');
  });

  it('resets create form values', () => {
    createFixture();
    fixture.detectChanges();
    fillValidForm();

    component.resetForm();

    expect(component.form.getRawValue()).toEqual({
      [PRODUCT_FORM_KEYS.id]: '',
      [PRODUCT_FORM_KEYS.name]: '',
      [PRODUCT_FORM_KEYS.description]: '',
      [PRODUCT_FORM_KEYS.logo]: '',
      [PRODUCT_FORM_KEYS.dateRelease]: '',
      [PRODUCT_FORM_KEYS.dateRevision]: '',
    });
  });

  it('restores the selected product and disables id when reset in update mode', () => {
    routeId = 'pro';
    productStore.getById.mockReturnValue(product);
    createFixture();
    fixture.detectChanges();
    component.form.controls[PRODUCT_FORM_KEYS.name].setValue('Changed');

    component.resetForm();

    expect(component.form.controls[PRODUCT_FORM_KEYS.name].value).toBe(
      'Valid product'
    );
    expect(component.form.controls[PRODUCT_FORM_KEYS.id].disabled).toBe(true);
  });

  it('updates revision validity when release date changes', () => {
    createFixture();
    fixture.detectChanges();
    component.form.controls[PRODUCT_FORM_KEYS.dateRelease].setValue('2026-02-10');
    component.form.controls[PRODUCT_FORM_KEYS.dateRevision].setValue('2027-02-11');

    component.form.controls[PRODUCT_FORM_KEYS.dateRelease].setValue('2028-02-10');

    expect(
      component.form.controls[PRODUCT_FORM_KEYS.dateRevision].hasError(
        'revisionDateOneYearAfterRelease'
      )
    ).toBe(true);
  });

  it('displays the loading state in the submit button', () => {
    const visible = signal(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [ProductDetailsComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: () => ({
            snapshot: { paramMap: convertToParamMap({}) },
          }),
        },
        { provide: Router, useValue: router },
        { provide: ProductStore, useValue: productStore },
        { provide: SpinnerService, useValue: { visible } },
        {
          provide: ApplicationErrorService,
          useValue: applicationErrorService,
        },
      ],
    });
    createFixture();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button[type="submit"]').disabled).toBe(
      true
    );
    expect(fixture.nativeElement.querySelector('button[type="submit"]').textContent.trim()).toBe(
      'Guardando...'
    );
  });
});
