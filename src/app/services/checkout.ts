import { Injectable } from '@angular/core';
import { OrderService } from './orders';
import { CustomerService } from './customers';
import { CheckoutRequest } from '../interfaces/checkout';
import { Observable, of } from 'rxjs';
import { switchMap, map, catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Order } from '../interfaces/orders';

@Injectable({
  providedIn: 'root'
})
export class CheckoutService {
   private apiUrl = 'http://localhost:3000/orders';

  constructor(
    private orderService: OrderService,
    private customerService: CustomerService,
    private http: HttpClient
  ) {}

  processCheckout(req: CheckoutRequest): Observable<string | null> {
    const order: Order = {
      id: Date.now().toString(),
      customerId: req.customerEmail,
      customerName: req.customerName,
      email: req.customerEmail,
      phone: req.customerPhone,
      address: req.customerAddress,
      totalAmount: req.totalAmount,
      status: 'processing' as const,
      createdAt: new Date().toISOString(),
      items: req.items
    };

    // 🔹 Gửi dữ liệu đơn hàng lên JSON Server
    return this.http.post<Order>(this.apiUrl, order).pipe(
      switchMap((created) => {
        if (!created) return of(null);

        return this.customerService.getCustomerByUsername(req.customerName).pipe(
          switchMap((found: any[]) => {
            const now = new Date();

            if (found && found.length > 0) {
              const cust = found[0];
              const newTotalOrders = (cust.totalOrders || 0) + 1;
              const newTotalSpent = (cust.totalSpent || 0) + req.totalAmount;

              return this.customerService
                .patchCustomerTotals(cust.id, {
                  totalOrders: newTotalOrders,
                  totalSpent: newTotalSpent,
                  lastOrderDate: now
                })
                .pipe(map(() => created.id), catchError(() => of(created.id)));
            } else {
              const newCust = {
                id: 'CUST' + Date.now().toString(36).toUpperCase(),
                name: req.customerName,
                email: req.customerEmail,
                phone: req.customerPhone,
                address: req.customerAddress,
                totalOrders: 1,
                totalSpent: req.totalAmount,
                status: 'active',
                lastOrderDate: now
              };
              return this.customerService
                .createCustomer(newCust)
                .pipe(map(() => created.id), catchError(() => of(created.id)));
            }
          })
        );
      }),
      catchError((err) => {
        console.error('Checkout error:', err);
        return of(null);
      })
    );
  }

  // 🔹 Lấy chi tiết đơn hàng
  getOrderById(orderId: string): Observable<Order> {
  return this.http.get<Order>(`${this.apiUrl}/${orderId}`);
}

  // 🔹 Cập nhật trạng thái đơn hàng
  updateOrderStatus(orderId: string, newStatus: Order['status']): Observable<boolean> {
    return this.http.patch(`${this.apiUrl}/${orderId}`, { status: newStatus }).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }
  createOrder(order: Order): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, order);
  }
}
