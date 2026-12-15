import { Component, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DEFAULT_PRODUCT_FORM_VALUES } from '@products/presentation/constants/product-details.constants';
import { DatePipe } from '@angular/common';
import { DEFAULT_DATE_FORMAT } from '@shared/domain/constants/date.constants';
import { PRODUCT_FORM_KEYS } from '@products/presentation/enums/product-form-keys.enum';
import { ProductStore } from '@products/application/store/product.store';
import { IProduct, Product } from '@products/domain/model/Product.model';
import { isNotNullish, isNullish } from '@shared/application/utils/validation.util';
import { trimObjectValues } from '@shared/application/utils/object.util';
import {FormErrorDirective} from "@shared/presentation/directives/form-error.directive";

@Component({
  selector: 'tcs-product-page',
  imports: [RouterLink, ReactiveFormsModule, FormErrorDirective],
  providers: [DatePipe],
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css'],
})
export class ProductDetailsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly datePipe = inject(DatePipe);
  private readonly productStore = inject(ProductStore);
  private readonly route = inject(ActivatedRoute);

  public readonly form: FormGroup = this.getInitForm();
  public readonly formKeys = PRODUCT_FORM_KEYS;
  public readonly productId = this.route.snapshot.paramMap.get('id');
  public readonly loading = this.productStore.loading;

  public readonly isUpdateMode = computed<boolean>(() => isNotNullish(this.productId));

  public ngOnInit(): void {
    if (this.isUpdateMode()) {
      this.updateFormWithProductSelected();
    }
  }

  public getInitForm(): FormGroup {
    return this.fb.group({
      [PRODUCT_FORM_KEYS.id]: [
        DEFAULT_PRODUCT_FORM_VALUES.id,
        [Validators.required, Validators.minLength(3), Validators.maxLength(10)],
      ],
      [PRODUCT_FORM_KEYS.name]: [
        DEFAULT_PRODUCT_FORM_VALUES.name,
        [Validators.required, Validators.minLength(6), Validators.maxLength(100)],
      ],
      [PRODUCT_FORM_KEYS.description]: [
        DEFAULT_PRODUCT_FORM_VALUES.description,
        [Validators.required, Validators.minLength(10), Validators.maxLength(200)],
      ],
      [PRODUCT_FORM_KEYS.logo]: [DEFAULT_PRODUCT_FORM_VALUES.logo, Validators.required],
      [PRODUCT_FORM_KEYS.dateRelease]: [
        this.getDateFormated(DEFAULT_PRODUCT_FORM_VALUES.dateRelease),
        Validators.required,
      ],
      [PRODUCT_FORM_KEYS.dateRevision]: [
        this.getDateFormated(DEFAULT_PRODUCT_FORM_VALUES.dateRevision),
        Validators.required,
      ],
    });
  }

  public submitForm(): void {
    const formValue = trimObjectValues(this.form.getRawValue());

    if (this.form.invalid) return;

    try {
      const product = Product.validate(formValue as Product);

      if (this.isUpdateMode()) {
        const productId = this.productId;

        this.productStore.updateProduct(product, productId!);

        return;
      }

      this.productStore.createProduct(product);
    } catch (error) {
      console.warn('Product validation error', error);
    }
  }

  public resetForm(): void {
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

    if (isNullish(productToEdit)) return;

    this.patchFormWithProduct(productToEdit!);
    this.form.get(PRODUCT_FORM_KEYS.id)?.disable();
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
}
