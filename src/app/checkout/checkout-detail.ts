import { Component,OnInit, inject } from '@angular/core';
import { OrderService } from '../services/orders';
import { ActivatedRoute } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
@Component({
  selector: 'app-checkout-detail',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './checkout-detail.html',
  styleUrl: './checkout-detail.css'
})
export class CheckoutDetail implements OnInit {
private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);

  order: any = null;
  loading = true;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.orderService.getOrderById(id).subscribe({
      next: (data) => {
        this.order = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Lỗi khi lấy chi tiết đơn hàng:', err);
        this.loading = false;
      }
    });
  }

  get subtotal(): number {
    return this.order?.items?.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0) || 0;
  }

  get shipping(): number {
    return this.order?.shipping ?? 0;
  }

  get total(): number {
    return this.subtotal + this.shipping;
  }
}
