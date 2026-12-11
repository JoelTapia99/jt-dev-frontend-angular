import type { Observable } from 'rxjs';
import type { ISuccessfulApiResponse } from '../../../../../shared/domain/models/ApiResponse.model';
import type { Product } from '../../../domain/model/Product.model';

/** Define las operaciones del repositorio HTTP sobre el modelo de dominio de productos. */
export abstract class IProductHttpRepository {
  /**
   * Obtiene todos los productos.
   *
   * @returns Observable que emite el listado y el mensaje de la API.
   */
  public abstract getAll(): Observable<ISuccessfulApiResponse<Product[]>>;

  /**
   * Crea un producto.
   *
   * @param product - Datos del producto que se va a registrar.
   * @returns Observable que emite el producto creado y el mensaje de la API.
   */
  public abstract create(product: Product): Observable<ISuccessfulApiResponse<Product>>;

  /**
   * Actualiza el producto identificado por el ID indicado.
   *
   * @param product - Datos actualizados del producto.
   * @param id - Identificador del producto en la ruta de la petición.
   * @returns Observable que emite el producto actualizado y el mensaje de la API.
   */
  public abstract update(
    product: Product,
    id: Product['id']
  ): Observable<ISuccessfulApiResponse<Product>>;

  /**
   * Elimina un producto por su identificador.
   *
   * @param id - Identificador del producto que se va a eliminar.
   * @returns Observable que emite el mensaje de la API.
   */
  public abstract delete(id: string): Observable<{ message: string }>;

  /**
   * Comprueba si existe un producto con el identificador indicado.
   *
   * @param id - Identificador del producto que se va a consultar.
   * @returns Observable que emite `true` si existe o `false` en caso contrario.
   */
  public abstract existsById(id: string): Observable<boolean>;
}
