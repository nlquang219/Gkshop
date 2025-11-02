import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService } from '../services/cart-service';
import { AuthService } from '../services/auth';
import { CustomerService } from '../services/customers';

import { Router } from '@angular/router';
import { CheckoutService } from '../services/checkout';
import { Order } from '../interfaces/orders';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  standalone: true,
  
})
export class Checkout {
  private cartService = inject(CartService);
  private checkoutService = inject(CheckoutService);
  private auth = inject(AuthService);
  private customerService = inject(CustomerService);
  private router = inject(Router);

  // ✅ Lấy user hiện tại
  private user = this.auth.getCurrentUser();

  // ✅ Thông tin khách hàng
  customerName = typeof this.user === 'object' && this.user !== null ? this.user.username : '';
  customerEmail = '';
  customerPhone = '';
  customerAddress = '';

  // ✅ Dữ liệu giỏ hàng
  carts = this.cartService.carts;
  totalAmount = computed(() =>
    this.carts()
      .filter(i => i.active)
      .reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0)
  );
  activeItems = computed(() => this.carts().filter(i => i.active));

  submitting = false;
  successOrderId: string | null = null;

  ngOnInit(): void {
  if (this.user && typeof this.user === 'object' && this.user.username) {
    const username = this.user.username;
    console.log('👤 Đang tìm khách hàng theo username:', username);

    this.customerService.getCustomerByUsername(username).subscribe({
      next: (cust) => {
        if (cust) {
          console.log('✅ Lấy được thông tin khách hàng:', cust);
          this.customerName = cust.fullname || '';
          this.customerEmail = cust.email || '';
          this.customerPhone = cust.phone || '';
          this.customerAddress = cust.address || '';
        } else {
          console.warn('⚠️ Không tìm thấy khách hàng trong db.json');
        }
      },
      error: (err) => console.error('❌ Lỗi khi lấy thông tin khách hàng:', err)
    });
  }
}
  submitOrder(): void {
    if (this.totalAmount() <= 0) {
      alert('Không có sản phẩm để thanh toán');
      return;
    }
    if (!this.customerName || !this.customerEmail) {
      alert('Vui lòng nhập tên và email');
      return;
    }

    this.submitting = true;

    const items = this.carts()
  .filter(i => i.active)
  .map(c => ({
    productId: c.productId || c.id,
    productName: c.title,
    quantity: c.quantity,
    price: c.price,
    image: c.image || c.thumbnail || 'https://via.placeholder.com/80'
  }));


    const order: Order = {
  id: 'ORD' + Date.now().toString(36).toUpperCase(),
  customerName: this.customerName,   // ✅ thêm dòng này
  fullname: this.customerName,
  email: this.customerEmail,
  phone: this.customerPhone,
  address: this.customerAddress,
  totalAmount: this.totalAmount(),
  status: 'processing',
  createdAt: new Date().toISOString(),
  items
};


    this.checkoutService.createOrder(order).subscribe({
      next: (res) => {
        this.submitting = false;
        this.cartService.clearCart();
        this.successOrderId = res.id ?? order.id;
        this.router.navigate(['/order', this.successOrderId]);
      },
      error: (err) => {
        this.submitting = false;
        console.error('Lỗi khi tạo đơn:', err);
        alert('Đặt hàng thất bại');
      }
    });
  }

  goBackToCart(): void {
    this.router.navigate(['/cart']);
  }
}