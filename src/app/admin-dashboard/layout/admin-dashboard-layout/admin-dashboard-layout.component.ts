import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { User } from '../../../auth/interfaces/users.interfaces';


@Component({
  selector: 'app-admin-dashboard-layout',
  imports: [RouterOutlet, RouterLink,RouterLinkActive],
  templateUrl: './admin-dashboard-layout.component.html',
})
export class AdminDashboardLayoutComponent {
  authService = inject(AuthService);
  user = computed(()=> this.authService.user())
}
