import { Routes } from '@angular/router';
import { AdminDashboardLayoutComponent } from './layout/admin-dashboard-layout/admin-dashboard-layout.component';
import { ProductsAdminPageComponent } from './pages/products-admin-page/products-admin-page.component';
import { ProducAdminPageComponent } from './pages/produc-admin-page/produc-admin-page.component';
import { isAdminGuard } from '@auth/guards/is-admin.guard';

export const adminDashboardRoutes: Routes = [
  {
    path: '',
    component: AdminDashboardLayoutComponent,
     canMatch: [isAdminGuard],
    children: [
        {
            path: 'products',
            component: ProductsAdminPageComponent,
        },
        {
            path: 'product/:id',
            component: ProducAdminPageComponent,
        },
        {
            path: '**',
            redirectTo: 'products',
        },
    ],
}

]


export default adminDashboardRoutes;
