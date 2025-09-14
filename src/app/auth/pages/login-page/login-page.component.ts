import { Component, inject, signal, } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HasErrorComponent } from "@auth/hasError/hasError.component";
import { AuthService } from '@auth/services/auth.service';
import { Observable } from 'rxjs';
import { FrontNavbarComponent } from "@store-front/components/front-navbar/front-navbar.component";
@Component({
  selector: 'login-page',
  imports: [RouterLink, ReactiveFormsModule, HasErrorComponent, FrontNavbarComponent],
  templateUrl: './login-page.component.html',
})
export class LoginPageComponent {
fb = inject(FormBuilder);
hasError = signal(false);
isPosting = signal(false);
authService = inject(AuthService);
router = inject (Router)

loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
});

onSubmit() {
    if (this.loginForm.invalid) {
        this.hasError.set(true);
        setTimeout(() => {
            this.hasError.set(false);
        }, 2000);
        return;
    }
    const { email, password } = this.loginForm.value;
    console.log({ email, password });

    // Aquí continuaría la lógica de login...
    this.authService.login(email!, password!).subscribe(isValid =>{
      if(isValid){
        this.router.navigateByUrl('/');
        return;
      }
      console.log(isValid);
    })
}


}
