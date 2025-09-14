import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductsTableComponent } from "@products/components/products-table/products-table.component";
import { ProductsService } from '@products/services/products.service';
import { paginationService } from '@shared/pagination/pagination.service';
import { PaginationComponent } from "@shared/pagination/pagination.component";
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-products-admin-page',
  imports: [ProductsTableComponent, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.component.html',
})
export class ProductsAdminPageComponent {
  productsService = inject(ProductsService);
  paginationService = inject(paginationService)
  productsPerpage = signal(10);

   productsResources= rxResource({
    params: () => ({page: this.paginationService.currentPage()-1,
      limit : this.productsPerpage()
    }),
    stream: ({ params }) => {
    return this.productsService.getProducts({
      offset: params.page * 9,
      limit: params.limit
    });
    }
  })
 }
