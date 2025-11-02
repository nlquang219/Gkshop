import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { Order, OrderFilter } from '../interfaces/orders';

// export interface OrderItem {
//   id: string;
//   productId: string;
//   title: string;
//   price: number;
//   quantity: number;
//   image: string;
// }

// export interface Order {
//   id: string;
//   items: OrderItem[];
//   subtotal: number;
//   shipping: number;
//   total: number;
//   createdAt: string;
// }
interface OrderResponse {
  data: Order[];
  total: number;
}
@Injectable({ providedIn: 'root' })
export class OrderService {
 private storageKey = 'orders';
  orders = signal<Order[]>([]);
  private apiUrl = 'http://localhost:3000/orders';

  constructor(private http: HttpClient) {}

  // 🔹 Lấy danh sách đơn hàng (có lọc & phân trang)
  getOrders(filter?: OrderFilter): Observable<{ data: Order[]; total: number }> {
    return this.http.get<Order[]>(this.apiUrl).pipe(
      map((orders) => {
        let filtered = orders;

        if (filter?.search) {
          const searchLower = filter.search.toLowerCase();
          filtered = filtered.filter(
            (o) =>
              (o.fullname?.toLowerCase() ?? '').includes(searchLower) ||
              (o.email?.toLowerCase() ?? '').includes(searchLower)
          );
        }

        if (filter?.status) {
          filtered = filtered.filter((o) => o.status === filter.status);
        }

        const total = filtered.length;

        if (filter?.page && filter?.limit) {
          const start = (filter.page - 1) * filter.limit;
          filtered = filtered.slice(start, start + filter.limit);
        }

        return { data: filtered, total };
      })
    );
  }

  // 🔹 Lấy chi tiết 1 đơn hàng
  getOrderById(id: string): Observable<Order | null> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of(null))
    );
  }

  // 🔹 Cập nhật trạng thái đơn hàng
  updateOrderStatus(id: string, status: Order['status']): Observable<boolean> {
    return this.http.patch(`${this.apiUrl}/${id}`, { status }).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  // 🔹 Tạo đơn hàng mới
  createOrder(order: Order): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, order).pipe(
      catchError((err) => {
        console.error('❌ Lỗi tạo đơn hàng:', err);
        throw err;
      })
    );
  }
}