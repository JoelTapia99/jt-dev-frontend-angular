import { IProduct } from '@products/domain/model/Product.model';
import { ProductDto } from '../dto/Product.dto';

export class ProductMapper {
  public static toModel(dto: ProductDto): IProduct {
    return {
      id: dto.id,
      name: dto.name,
      description: dto.description,
      logo: dto.logo,
      dateRelease: dto.date_release ? new Date(dto.date_release) : null,
      dateRevision: dto.date_revision ? new Date(dto.date_revision) : null,
    };
  }

  public static toModelList(dtoList: ProductDto[]): IProduct[] {
    return dtoList.map(dto => this.toModel(dto));
  }

  public static toDto(product: IProduct): ProductDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      logo: product.logo,
      date_release: product.dateRelease?.toISOString() ?? null,
      date_revision: product.dateRevision?.toISOString() ?? null,
    };
  }
}
