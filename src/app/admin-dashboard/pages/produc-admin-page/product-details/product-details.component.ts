import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Product } from '@products/interfaces/products.interface';
import { ProductCarouselComponent } from "@products/components/ProductCarousel/ProductCarousel.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';
import { FormErrorLabelComponent } from "@shared/form-error-label/form-error-label.component";
import { ProductsService } from '@products/services/products.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [ProductCarouselComponent, ReactiveFormsModule, FormErrorLabelComponent],
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit{

  router = inject(Router);
  productServic = inject(ProductsService)
  product = input.required<Product>()
  fb = inject(FormBuilder);
  wasSave = signal(false);
  imageFileList: FileList |undefined= undefined;
  tempImages=signal<string[]>([]);

  imagesToCarousel = computed(() => {
    const currentProductImages = [
        ...this.product().images,
        ...this.tempImages(),
    ];
    return currentProductImages;
});
productForm = this.fb.group({
  title: ['', [Validators.required]],
  description: ['', [Validators.required]],
  slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
  price: [0, [Validators.required, Validators.min(0)]],
  stock: [0, [Validators.required, Validators.min(0)]],
  sizes: [['']],
  images:[[]],
  tags: [''],
  gender:['men', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]]
});

  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  ngOnInit(): void {
    this.setFormValue(this.product());
}

setFormValue(formLike: Partial<Product>) {
    // this.productForm.reset(this.product() as any);
    this.productForm.patchValue(formLike as any);
    this.productForm.patchValue({tags: formLike.tags?.join(',') });
}
onSizeClicked(size: string) {
    const currentSizes = this.productForm.value.sizes ?? [];
    if (currentSizes.includes(size)) {
        currentSizes.splice(currentSizes.indexOf(size), 1);
    } else {
        currentSizes.push(size);
    }
    this.productForm.patchValue({ sizes: currentSizes });
}

async  onSubmit() {
  const isValid = this.productForm.valid;
  this.productForm.markAllAsTouched();
  if (!isValid) return;
  const formValue = this.productForm.value;
   const productLike: Partial<Product> =
   { ...(formValue as any), tags: formValue.tags ?.toLowerCase().split('.').map(tag => tag.trim() ?? []) };
   console.log({productLike})





      if(this.product().id === 'new'){
        //firstValueFrom recibe un observable y lo convierte en una promesa
        const product = await firstValueFrom( this.productServic.createProduct(productLike, this.imageFileList))

          console.log('Product created successfully');
          this.router.navigate(['/admin/product', product.id])
        }

      else{
        await firstValueFrom(
           this.productServic.updateProduct(this.product().id, productLike,  this.imageFileList)
        )

      }


      this.wasSave.set(true);
      setTimeout(() => {
        this.wasSave.set(false);
      },3000);
}




onFileChange($event: Event) {
const files = ($event.target as HTMLInputElement).files;
this.imageFileList = files ?? undefined;
const imagesUrl = Array.from(files ?? []).map(file => URL.createObjectURL(file));
this.tempImages.set(imagesUrl)
console.log({imagesUrl})
}
}
