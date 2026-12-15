import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { ISuccessfulApiResponse } from '@shared/domain/models/ApiResponse.model';
import { IProduct } from '@products/domain/model/Product.model';
import { ProductDto } from '@products/infrastructure/dto/Product.dto';
import { ProductMapper } from '@products/infrastructure/mapper/Product.mapper';
import { IProductHttpRepository } from '@products/application/repository/IProductHttp.repository';

@Injectable()
export class ProductHttpRepository implements IProductHttpRepository {
  private readonly apiUrl = `api/bp/products`;
  private readonly http = inject(HttpClient);

  public getAll(): Observable<ISuccessfulApiResponse<IProduct[]>> {
    return this.http
      .get<ISuccessfulApiResponse<ProductDto[]>>(this.apiUrl)
      .pipe(map(response => ({ ...response, data: ProductMapper.toModelList(response.data) })));
  }

  public create(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.http
      .post<ISuccessfulApiResponse<ProductDto>>(this.apiUrl, ProductMapper.toDto(product))
      .pipe(map(response => ({ ...response, data: ProductMapper.toModel(response.data) })));
  }

  public update(product: IProduct): Observable<ISuccessfulApiResponse<IProduct>> {
    return this.http
      .put<ISuccessfulApiResponse<ProductDto>>(
        `${this.apiUrl}/${product.id}`,
        ProductMapper.toDto(product)
      )
      .pipe(map(response => ({ ...response, data: ProductMapper.toModel(response.data) })));
  }

  public delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  public existsById(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/verification/${id}`);
  }
}
