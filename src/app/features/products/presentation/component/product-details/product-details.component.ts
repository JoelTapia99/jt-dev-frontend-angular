import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  DEFAULT_PRODUCT_FORM_VALUES,
  FORM_ERROR_MESSAGES,
} from '@products/presentation/constants/product-details.constants';
import { DEFAULT_DATE_FORMAT } from '@shared/domain/constants/date.constants';
import { PRODUCT_FORM_KEYS } from '@products/presentation/enums/product-form-keys.enum';
import { ProductStore } from '@products/presentation/stores/product.store';
import { IProduct, Product, PRODUCT_VALIDATION_RULES } from '@products/domain/model/Product.model';
import { isNotNullish } from '@shared/application/utils/validation.util';
import { trimObjectValues } from '@shared/application/utils/object.util';
import { FormErrorDirective } from '@shared/presentation/directives/form-error.directive';
import {
  parseDateInputValue,
  releaseDateTodayOrAfterValidator,
  revisionDateOneYearAfterReleaseValidator,
  trimmedLengthRangeValidator,
  trimmedRequiredValidator,
} from '@products/presentation/validators/product-form.validators';
import { SpinnerService } from '@shared/presentation/services/spinner.service';
import { ApplicationErrorService } from '@shared/presentation/services/application-error.service';
import { ApplicationException } from '@shared/application/exceptions/application.exception';

type ProductFormGroup = FormGroup<{
  [PRODUCT_FORM_KEYS.id]: FormControl<string>;
  [PRODUCT_FORM_KEYS.name]: FormControl<string>;
  [PRODUCT_FORM_KEYS.description]: FormControl<string>;
  [PRODUCT_FORM_KEYS.logo]: FormControl<string>;
  [PRODUCT_FORM_KEYS.dateRelease]: FormControl<string>;
  [PRODUCT_FORM_KEYS.dateRevision]: FormControl<string>;
}>;

type ProductFormValue = ReturnType<ProductFormGroup['getRawValue']>;

@Component({
  selector: 'tcs-product-page',
  imports: [RouterLink, ReactiveFormsModule, FormErrorDirective],
  providers: [DatePipe],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css'],
})
export class ProductDetailsComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly datePipe = inject(DatePipe);
  private readonly productStore = inject(ProductStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly spinnerService = inject(SpinnerService);
  private readonly applicationErrorService = inject(ApplicationErrorService);

  public readonly form: ProductFormGroup = this.getInitForm();
  public readonly formKeys = PRODUCT_FORM_KEYS;
  public readonly productId = this.route.snapshot.paramMap.get('id');
  public readonly loading = this.spinnerService.visible;
  public readonly formErrorMessages = FORM_ERROR_MESSAGES;
  public readonly idBusinessErrorMessage = signal('');

  public readonly isUpdateMode = computed<boolean>(() => isNotNullish(this.productId));

  public ngOnInit(): void {
    this.watchDateReleaseChanges();

    if (this.isUpdateMode()) {
      this.verifyIfIdExists(this.productId);
      this.updateFormWithProductSelected();
    }
  }

  public getInitForm(): ProductFormGroup {
    return this.fb.group({
      [PRODUCT_FORM_KEYS.id]: [
        DEFAULT_PRODUCT_FORM_VALUES.id,
        [
          trimmedRequiredValidator(),
          trimmedLengthRangeValidator(
            PRODUCT_VALIDATION_RULES.id.minLength,
            PRODUCT_VALIDATION_RULES.id.maxLength
          ),
        ],
      ],
      [PRODUCT_FORM_KEYS.name]: [
        DEFAULT_PRODUCT_FORM_VALUES.name,
        [
          trimmedRequiredValidator(),
          trimmedLengthRangeValidator(
            PRODUCT_VALIDATION_RULES.name.minLength,
            PRODUCT_VALIDATION_RULES.name.maxLength
          ),
        ],
      ],
      [PRODUCT_FORM_KEYS.description]: [
        DEFAULT_PRODUCT_FORM_VALUES.description,
        [
          trimmedRequiredValidator(),
          trimmedLengthRangeValidator(
            PRODUCT_VALIDATION_RULES.description.minLength,
            PRODUCT_VALIDATION_RULES.description.maxLength
          ),
        ],
      ],
      [PRODUCT_FORM_KEYS.logo]: [DEFAULT_PRODUCT_FORM_VALUES.logo, trimmedRequiredValidator()],
      [PRODUCT_FORM_KEYS.dateRelease]: [
        this.getDateFormated(DEFAULT_PRODUCT_FORM_VALUES.dateRelease),
        [Validators.required, releaseDateTodayOrAfterValidator()],
      ],
      [PRODUCT_FORM_KEYS.dateRevision]: [
        this.getDateFormated(DEFAULT_PRODUCT_FORM_VALUES.dateRevision),
        [
          Validators.required,
          revisionDateOneYearAfterReleaseValidator(
            PRODUCT_FORM_KEYS.dateRelease,
            PRODUCT_VALIDATION_RULES.revisionYearsAfterRelease
          ),
        ],
      ],
    });
  }

  public submitForm(): void {
    this.form.markAllAsTouched();
    this.clearIdBusinessError();

    if (this.form.invalid) return;

    const formValue = trimObjectValues(this.form.getRawValue());
    const product = this.mapFormToProduct(formValue);

    if (!product) return;

    const saveAction =
      this.isUpdateMode() && this.productId
        ? this.productStore.updateProduct(product)
        : this.productStore.createProduct(product);

    saveAction.subscribe({
      next: () => {
        this.clearIdBusinessError();
        this.applicationErrorService.clear();
        this.navigateToProductsList();
      },
      error: (error: unknown) => {
        if (!(error instanceof ApplicationException)) {
          this.applicationErrorService.set(error);

          return;
        }

        if (this.setIdBusinessError(error)) {
          return;
        }

        this.applicationErrorService.set(error);
      },
    });
  }

  public resetForm(): void {
    this.clearIdBusinessError();

    if (this.isUpdateMode()) {
      this.updateFormWithProductSelected();

      return;
    }

    this.form.reset({
      [PRODUCT_FORM_KEYS.id]: '',
      [PRODUCT_FORM_KEYS.name]: '',
      [PRODUCT_FORM_KEYS.description]: '',
      [PRODUCT_FORM_KEYS.logo]: '',
      [PRODUCT_FORM_KEYS.dateRelease]: '',
      [PRODUCT_FORM_KEYS.dateRevision]: '',
    });
  }

  private getDateFormated(date: string | Date | null): string {
    if (!date) return '';

    return this.datePipe.transform(date, DEFAULT_DATE_FORMAT) || '';
  }

  private updateFormWithProductSelected(): void {
    const productId = this.productId;

    if (!productId) return;

    const productToEdit = this.productStore.getById(productId);

    if (!productToEdit) {
      this.navigateToProductsList();

      return;
    }

    this.patchFormWithProduct(productToEdit);
    this.form.controls[PRODUCT_FORM_KEYS.id].disable();
  }

  private patchFormWithProduct(product: IProduct): void {
    this.form.reset({
      [PRODUCT_FORM_KEYS.id]: product.id,
      [PRODUCT_FORM_KEYS.name]: product.name,
      [PRODUCT_FORM_KEYS.description]: product.description,
      [PRODUCT_FORM_KEYS.logo]: product.logo,
      [PRODUCT_FORM_KEYS.dateRelease]: this.getDateFormated(product.dateRelease),
      [PRODUCT_FORM_KEYS.dateRevision]: this.getDateFormated(product.dateRevision),
    });
  }

  private mapFormToProduct(formValue: ProductFormValue): Product | null {
    const dateRelease = parseDateInputValue(formValue[PRODUCT_FORM_KEYS.dateRelease]);
    const dateRevision = parseDateInputValue(formValue[PRODUCT_FORM_KEYS.dateRevision]);

    if (!dateRelease || !dateRevision) return null;

    return new Product(
      formValue[PRODUCT_FORM_KEYS.id],
      formValue[PRODUCT_FORM_KEYS.name],
      formValue[PRODUCT_FORM_KEYS.description],
      formValue[PRODUCT_FORM_KEYS.logo],
      dateRelease,
      dateRevision
    );
  }

  private watchDateReleaseChanges(): void {
    this.form.controls[PRODUCT_FORM_KEYS.dateRelease].valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.form.controls[PRODUCT_FORM_KEYS.dateRevision].updateValueAndValidity({
          onlySelf: true,
        });
      });
  }

  private setIdBusinessError(error: ApplicationException): boolean {
    if (error.code === 'ENTITY_ALREADY_EXISTS') {
      this.form.controls[PRODUCT_FORM_KEYS.id].markAsTouched();
      this.idBusinessErrorMessage.set('El id ya existe');
      this.applicationErrorService.clear();

      return true;
    }

    if (error.code === 'ENTITY_NOT_FOUND') {
      this.form.controls[PRODUCT_FORM_KEYS.id].markAsTouched();
      this.idBusinessErrorMessage.set('El id no existe, refresca la pagina');
      this.applicationErrorService.clear();

      return true;
    }

    return false;
  }

  private clearIdBusinessError(): void {
    this.idBusinessErrorMessage.set('');
  }

  private verifyIfIdExists(id: string | null): void {
    if (!id) {
      this.navigateToProductsList();

      return;
    }

    const product = this.productStore.getById(id);

    if (!product) {
      this.navigateToProductsList();
    }
  }

  private navigateToProductsList(): void {
    void this.router.navigate(['/productsList']);
  }
}
