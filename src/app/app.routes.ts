import { Routes } from '@angular/router';
import { Bookdetail } from './bookdetail/bookdetail';
import { Home } from './home/home';
import { Cart } from './cart/cart';
import { Dashboard } from './dashboard/dashboard';
import { Ebook } from './ebook/ebook';
import { About } from './about/about';
import { News } from './news/news';
import { Login } from './auth/login/login';
import { Register } from './auth/register/register';
import { Employess } from './auth/employess/employess';
import { Customers } from './auth/customers/customers';
import { Admin } from './admin/admin';
import { authGuard } from './auth/auth-guard';
import { OrderDetail } from './orders/detail';
import { OrdersList } from './orders/orders-list';
import { OrderCheckout } from './orders/order-checkout';

export const routes: Routes = [
    {
        path: '',
        component: Home,
        title: 'Home',
    },
    {
        path: 'book/:id',
        component: Bookdetail,
        title: 'Book detail',
    },
    {
        path: 'cart',
        component: Cart,
        title: 'Cart',
    },
    {
        path: 'about',
        component: About,
    },
    {
        path: 'news',
        component: News,
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'register',
        component: Register
    },
    { path: 'admin', component: Admin, canActivate: [authGuard] },

    {
        path: 'dashboard',
        component: Dashboard,
        canActivate: [authGuard],
        title: 'Dashboard',
        children: [
            {
                path: 'ebook',
                component: Ebook,
                title: 'Ebook',
            },
          {
                path: 'employee',
                component: Employess,
                title: 'Employess',
            },
            {
                path: 'customer',
                component: Customers,
                title: 'Customers',
            },
            {
                path: 'orders',
                component: OrdersList,
                title: 'Orders',
            },
        ],
    },
    { path: 'order/:orderId', component: OrderDetail, title: 'Order Detail' },
    { path: 'checkout/:orderId', component: OrderCheckout, title: 'Xác nhận đơn hàng' },
    // Fallback to home for unknown routes (acts as 404 handler)
    { path: '**', redirectTo: '' },
];
