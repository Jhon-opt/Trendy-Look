
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ProductCardComponent } from '@products/components/product-card/product-card.component';
import { ProductsService } from '@products/services/products.service';
//import { ProductCardComponent } from "../../../products/components/product-card/product-card.component";
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { PaginationComponent } from "@shared/pagination/pagination.component";
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { paginationService } from '@shared/pagination/pagination.service';


@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './home-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {


  productsService = inject(ProductsService);
  paginationService = inject(paginationService)
//   ActivatedRoute = inject(ActivatedRoute);
   //importante para futuro paginacion
//   currentPage = toSignal(
//   this.ActivatedRoute.queryParamMap.pipe(
//     map(params => (params.get('page') ? +params.get('page')! : 1)),
//      map((page) => (isNaN(page) ? 1 : page))
//   ),{ initialValue: 1}
// );

  productsResources= rxResource({
    params: () => ({page: this.paginationService.currentPage()-1}),
    stream: ({ params }) => {
    return this.productsService.getProducts({
      offset: params.page * 9,
    });
    }
  })
 }


