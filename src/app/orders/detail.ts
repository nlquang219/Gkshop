import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderService } from '../services/orders';
import { Auth } from '../auth/auth';
import { CustomerService } from '../services/customers';
import { EmployeeService } from '../services/employee';
import { ApiService } from '../services/api';
import { Order } from '../interfaces/orders';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './detail.html',
  styleUrls: ['./detail.css']
})
export class OrderDetail {
  private route = inject(ActivatedRoute);
  private ordersService = inject(OrderService);
  private auth = inject(Auth);
  private customers = inject(CustomerService);
  private employees = inject(EmployeeService);
  private router = inject(Router);
  private api = inject(ApiService);

  order?: Order;

  fullname = '';
  phone = '';
  email = '';
  address = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.ordersService.getOrderById(id).subscribe(order => {
      this.order = order || undefined;
    });

    const current = this.auth.getCurrentUser();
    if (current?.role === 'customer') {
      const c = this.customers.getCustomerId(current.id!);
      if (c) {
        this.fullname = c.fullname;
        this.phone = c.phone;
        this.email = c.email;
        this.address = c.address;
      }
    } else if (current) {
      const e = this.employees.getEmployees().find(x => x.id === current.id);
      if (e) {
        this.fullname = e.fullname;
        this.phone = e.phone;
        this.email = e.email;
        this.address = e.address;
      }
    }
  }

  placeOrder() {
    if (!this.fullname.trim() || !this.phone.trim() || !this.email.trim() || !this.address.trim()) {
      alert('Vui lòng điền đầy đủ thông tin.');
      return;
    }

    const order: Partial<Order> = {
      fullname: this.fullname,
      phone: this.phone,
      email: this.email,
      address: this.address,
      items: this.order?.items ?? [],
      subtotal: this.order?.subtotal ?? 0,
      shipping: this.order?.shipping ?? 0,
      total: this.order?.total ?? 0,
      createdAt: new Date().toISOString(),
    };

    this.ordersService.createOrder(order as Order).subscribe(res => {
      if (res) {
        alert('Đặt hàng thành công! Cảm ơn bạn.');
        this.router.navigate(['/checkout', res.id]);
      } else {
        alert('Có lỗi xảy ra khi đặt hàng!');
      }
    });
  }
}
