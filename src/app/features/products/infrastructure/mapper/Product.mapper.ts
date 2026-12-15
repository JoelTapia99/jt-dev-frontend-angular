import { IProduct } from '@products/domain/model/product/Product.model';
import { formatDateOnly, parseDateOnly } from '@shared/application/utils/date/date.util';
import { ProductDto } from '../dto/Product.dto';

export class ProductMapper {
  public static toModel(dto: ProductDto): IProduct {
    return {
      id: dto.id,
      name: dto.name,
      description: dto.description,
      logo: dto.logo,
      dateRelease: parseDateOnly(dto.date_release),
      dateRevision: parseDateOnly(dto.date_revision),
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
      date_release: formatDateOnly(product.dateRelease),
      date_revision: formatDateOnly(product.dateRevision),
    };
  }
}
