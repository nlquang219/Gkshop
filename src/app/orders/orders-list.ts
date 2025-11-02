import { Customer } from './../interfaces/customers';
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api';
import { AuthService } from '../services/auth'; // nếu bạn có AuthService để lấy role
import { CustomerService } from '../services/customers';
import { Bookservice } from '../services/bookservice';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  templateUrl: './orders-list.html',
  styleUrls: ['./orders-list.css'],
  imports: [CommonModule, FormsModule, DecimalPipe, DatePipe]
})
export class OrdersList implements OnInit {
  orders: any[] = [];
  loading = true;
  canEditStatus = false; // ✅ thêm thuộc tính này

  constructor(private api: ApiService, private auth: AuthService ,
    private customerService: CustomerService,
  private Bookservice: Bookservice

  ) {}

  ngOnInit() {
    this.loadOrders();
    this.checkPermissions();
  }

  // ✅ Kiểm tra quyền (admin hoặc nhân viên mới được đổi trạng thái)
  checkPermissions() {
    const user = this.auth.getCurrentUser?.() || this.auth.getCurrentUser();
    this.canEditStatus =
      user?.role === 'admin' || user?.role === 'employee';
  }

  // ✅ Lấy danh sách đơn hàng
  loadOrders() {
  this.loading = true;
  this.api.getOrders().pipe(
    switchMap((orders: any[]) => {
      if (!orders || orders.length === 0) {
        return of([]);
      }

      // Tạo một mảng các Observable xử lý từng order
      const ordersWithDetails$ = orders.map(order => {
        // Observable lấy customer (nếu có email)
        const customer$ = order.email
          ? this.customerService.getCustomerByEmail(order.email).pipe(
              catchError(() => of(null)) // nếu lỗi thì trả null
            )
          : of(null);

        // Observable lấy sản phẩm cho từng item
        const itemsWithProduct$ = order.items && order.items.length > 0
          ? forkJoin(
              order.items.map((item: any) =>
                this.Bookservice.getProductById(Number(item.productId)).pipe(
                  map(product => {
                    return { ...item, product };
                  }),
                  catchError(() => of({ ...item, product: null }))
                )
              )
            )
          : of([]);

        // Kết hợp customer và items có product lại
        return forkJoin([customer$, itemsWithProduct$]).pipe(
          map(([Customer, items]) => ({
            ...order,
            Customer,
            items
          }))
        );
      });

      // forkJoin tất cả orders có chi tiết
      return forkJoin(ordersWithDetails$);
    })
  ).subscribe({
    next: (ordersWithDetails) => {
      this.orders = ordersWithDetails;
      this.loading = false;
    },
    error: () => {
      this.orders = [];
      this.loading = false;
    }
  });
}

  // ✅ Cập nhật trạng thái đơn hàng
  updateOrderStatus(order: any, newStatus: string) {
    const oldStatus = order.status;
    order.status = newStatus;

    this.api.updateOrderStatus(order.id, newStatus).subscribe({
      next: () => {
        console.log(`Cập nhật trạng thái đơn hàng ${order.id} → ${newStatus}`);
      },
      error: () => {
        alert('Cập nhật thất bại!');
        order.status = oldStatus;
      }
    });
  }

  // ✅ Xóa đơn hàng
  deleteOrder(orderId: number) {
    if (!confirm('Bạn có chắc muốn xóa đơn hàng này không?')) return;

    this.api.deleteOrder(orderId).subscribe({
      next: () => {
        this.orders = this.orders.filter((o) => o.id !== orderId);
        alert('Đã xóa đơn hàng thành công!');
      },
      error: () => {
        alert('Xóa đơn hàng thất bại!');
      }
    });
  }
}
