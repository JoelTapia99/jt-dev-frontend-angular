import { Component, computed, input } from '@angular/core';
import { PAGE_SIZES } from '@shared/domain/constants/page-sizes.constant';
import { Paginator } from '@shared/application/utils/Pagination/Pagination.util';

type PageNumber = number | 'start-gap' | 'end-gap';

@Component({
  selector: 'tcs-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css'],
})
export class Pagination<T> {
  public readonly paginator = input.required<Paginator<T>>();

  public readonly pageSizes = PAGE_SIZES;

  public readonly pageNumbers = computed<PageNumber[]>(() => {
    const paginator = this.paginator();
    const total = paginator.totalPages();

    if (total <= 7) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }

    const current = paginator.currentPage();

    if (current <= 4) {
      return [1, 2, 3, 4, 5, 'end-gap', total];
    }

    if (current >= total - 3) {
      return [1, 'start-gap', total - 4, total - 3, total - 2, total - 1, total];
    }

    return [1, 'start-gap', current - 1, current, current + 1, 'end-gap', total];
  });
}
