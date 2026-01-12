import { Routes } from '@angular/router';
import { LoginPages } from './pages/login/login-pages/login-pages';
import { LoginPages2 } from './pages/login/login-pages2/login-pages2';
import { LoginPages3 } from './pages/login/login-pages3/login-pages3';
import { LoginPages4 } from './pages/login/login-pages4/login-pages4';
import { LoginPages5 } from './pages/login/login-pages5/login-pages5';
import { LoginPages6 } from './pages/login/login-pages6/login-pages6';
import { LoginPages7 } from './pages/login/login-pages7/login-pages7';
import { LoginPages8 } from './pages/login/login-pages8/login-pages8';
import { DashboardPage } from './pages/dashboard/dashboard-page/dashboard-page';
import { GestionFincas } from './pages/gestion/gestion-fincas/gestion-fincas';
import { ReservaComponent } from './pages/reservas/reserva/reserva';
import { UsersPage } from './pages/users/users-page/users-page';
import { NuevaFinca } from './pages/gestion/nueva-finca/nueva-finca';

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
        path: 'create-account-employer',
        component: LoginPages3
    },
    {
        path: 'forgot-password',
        component: LoginPages4
    },
    {
        path: 'email-verification',
        component: LoginPages5
    },
    {
        path: 'email-verification-code',
        component: LoginPages6
    },
    {
        path: 'reset-password',
        component: LoginPages7
    },
    {
        path: 'reset-successful',
        component: LoginPages8
    },
    {
        path: 'dashboard',
        component: DashboardPage
    },
    {
        path: 'gestion-fincas',
        component: GestionFincas
    },
    {
        path: 'reservas',
        component: ReservaComponent
    },
    {
        path: 'usuarios',
        component: UsersPage
    },
    {
        path: 'nueva-finca',
        component: NuevaFinca
    }
];
