import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CheckoutService } from '../services/checkout';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container py-5">
      <h2>Chi tiết đơn hàng #{{ orderId }}</h2>

      <div *ngIf="order; else loading">
        <p><strong>Tên khách hàng:</strong> {{ order.customerName }}</p>
        <p><strong>Email:</strong> {{ order.email }}</p>
        <p><strong>Tổng tiền:</strong> {{ order.totalAmount | number }}₫</p>

        <h4>Sản phẩm:</h4>
        <ul>
          <li *ngFor="let item of order.items">
            {{ item.productName }} (x{{ item.quantity }}) - {{ item.price | number }}₫
          </li>
        </ul>
      </div>

      <ng-template #loading>
        <p>Đang tải chi tiết đơn hàng...</p>
      </ng-template>
    </div>
  `,
})
export class OrderDetail {
  private route = inject(ActivatedRoute);
  private checkoutService = inject(CheckoutService);

  orderId: string | null = null;
  order: any = null;

  ngOnInit() {
    this.orderId = this.route.snapshot.paramMap.get('orderId');
    if (this.orderId) {
      this.checkoutService.getOrderById(this.orderId).subscribe(data => {
        this.order = data;
      });
    }
  }
}
