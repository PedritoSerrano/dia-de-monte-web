import { Routes } from '@angular/router';
import { LoginPages } from './pages/login/login-pages/login-pages';

export const routes: Routes = [
    {
        path: '',
        component: LoginPages,
        pathMatch: 'full'
    }
];
