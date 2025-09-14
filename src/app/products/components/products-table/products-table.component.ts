import { Component, input } from '@angular/core';
import { Product } from '@products/interfaces/products.interface';
import { ProductImagePipe } from "../../pipes/products-image.pipe";
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'products-table',
  imports: [ProductImagePipe, RouterLink, CurrencyPipe],
  templateUrl: './products-table.component.html',
})
export class ProductsTableComponent {
  products = input.required<Product[]>()
 }
