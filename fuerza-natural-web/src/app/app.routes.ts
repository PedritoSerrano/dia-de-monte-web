import { Routes } from '@angular/router';
import { LoginPages } from './pages/login/login-pages/login-pages';
import { LoginPages2 } from './pages/login/login-pages2/login-pages2';
import { LoginPages4 } from './pages/login/login-pages4/login-pages4';
import { LoginPages7 } from './pages/login/login-pages7/login-pages7';
import { DashboardPage } from './pages/dashboard/dashboard-page/dashboard-page';
import { GestionFincas } from './pages/gestion/gestion-fincas/gestion-fincas';
import { ReservaComponent } from './pages/reservas/reserva/reserva';
import { UsersPage } from './pages/users/users-page/users-page';
import { NuevaFinca } from './pages/gestion/nueva-finca/nueva-finca';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout-component/admin-layout-component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        component: LoginPages,
        pathMatch: 'full'
    },
    {
        path: 'create-account',
        component: LoginPages2
    },
    {
        path: 'forgot-password',
        component: LoginPages4
    },
    {
        path: 'reset-password',
        component: LoginPages7
    },
    {
        path: '',
        component: AdminLayoutComponent,
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                component: DashboardPage
            },
            {
                path: 'gestion-fincas',
                component: GestionFincas
            },
            {
                path: 'nueva-finca',
                component: NuevaFinca
            },
            {
                path: 'reservas',
                component: ReservaComponent
            },
            {
                path: 'usuarios',
                component: UsersPage
            }
        ]
    },
    {
        path: '**',
        redirectTo: ''
    }
];
