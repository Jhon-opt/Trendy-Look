import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/users.interfaces';
import { Gender, Product, ProductsResponse } from '@products/interfaces/products.interface';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProducts: Product={
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Kid,
  tags: [],
  images: [],
  user: {} as User
}

@Injectable({providedIn: 'root'})
export class ProductsService {

  private http = inject(HttpClient);


  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>();


  getProducts(options : Options): Observable<ProductsResponse> {

    const {limit=9,offset = 0,gender=''}= options;
    const url = `${baseUrl}/products?limit=${limit}&offset=${offset}&gender=${gender}`;
  console.log('➡️ Petición al backend:', url);
    const cacheKey = `${limit}-${offset}-${gender}`;
    if(this.productsCache.has(cacheKey)){
      return of (this.productsCache.get(cacheKey)!);
    }
    return this.http.get<ProductsResponse>(`${baseUrl}/products`, {
      params: {
        limit: limit,
        offset: offset,
        gender: gender
      },
    }).pipe(
      tap((response) => console.log('Products fetched successfully', response)),
      tap((response) => this.productsCache.set(cacheKey, response))
    );
  }



  getProductById(id: string): Observable<Product> {
    if(id==='new'){
      return of (emptyProducts);
    }
     const url = `${baseUrl}/products/${id}`;
     if(this.productCache.has(id)){
      return of (this.productCache.get(id)!);
     }
     console.log('➡️ Petición al backend:', url);
    return this.http.get<Product>(`${baseUrl}/products/${id}`).pipe(

      tap((response) => this.productCache.set(id, response))
    )


  }

  updateProduct(
  id: string,
  productLike: Partial<Product>,
  images?: FileList
): Observable<Product> {
  const currentImages = productLike.images ?? [];

return this.uploadImages(images).pipe(
    map((imageNames) => ({
        ...productLike,
        images: [...currentImages, ...imageNames],
    })),
    switchMap((updatedProduct) =>
        this.http.patch<Product>(`${baseUrl}/products/${id}`, updatedProduct)
    ),
    tap((product) => this.updateProductCache(product))
);

}

createProduct(productLike: Partial<Product>, images?: FileList): Observable<Product> {
    return this.http.post<Product>(`${baseUrl}/products`, productLike).pipe(
    tap((updatedProduct) => this.updateProductCache(updatedProduct))
  );
  }

updateProductCache(product: Product) {
  const productId = product.id;

  // Actualiza el cache individual del producto
  this.productCache.set(productId, product);

  // Actualiza el producto en cada lista paginada del cache
  this.productsCache.forEach((productResponse) => {
    productResponse.products = productResponse.products.map(
      (currentProduct) =>
        currentProduct.id === productId ? product : currentProduct
    );
  });
}



uploadImages(images?: FileList): Observable<string[]> {
    if (!images) return of([]);

    const uploadObservables = Array.from(images).map((imageFile) =>
        this.uploadImage(imageFile)
    );

    return forkJoin(uploadObservables);
}

uploadImage(imageFile: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', imageFile);

    return this.http
        .post<{ fileName: string }>(`${baseUrl}/files/product`, formData)
        .pipe(map((resp) => resp.fileName));
}


}

