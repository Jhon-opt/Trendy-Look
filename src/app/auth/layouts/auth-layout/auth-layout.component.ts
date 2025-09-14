import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FrontNavbarComponent } from "@store-front/components/front-navbar/front-navbar.component";

@Component({
  selector: 'auth-layout',
  imports: [RouterOutlet, FrontNavbarComponent],
  templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent { }
