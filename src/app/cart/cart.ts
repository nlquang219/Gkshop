import { Component, computed, inject } from '@angular/core';
import { CartService } from '../services/cart-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OrderService } from '../services/orders';
import { Order } from '../interfaces/orders';

@Component({
  selector: 'app-cart',
  imports: [CommonModule,FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  cartService = inject(CartService)
  orderService = inject(OrderService)
  router = inject(Router)
  carts = this.cartService.carts;
  active: boolean = false;
  increaseQuantity(item: any): void {
    this.cartService.updateQuantity(item, item.quantity + 1);
  }
  decreaseQuantity(item: any): void {
    if (item.quantity > 1) {
      this.cartService.updateQuantity(item, item.quantity - 1);
    }
  }
  removeItem(item: any): void {
    this.cartService.removeCart(item);
  }
  toggleBuy(item: any) {
this. cartService. toggleActive(item);
  }
toggleBuyAll(active: boolean) {
this. cartService.toggleActiveAll(active);
}
onSelectAllChange(event: Event): void {
const checked = (event. target as HTMLInputElement). checked;
this.toggleBuyAll(checked);
}
// Tất cả đa được chon hay chưa
allSelected = computed(
() => this.carts().length > 0 && this.carts().every((item) => item.active)
);
// Tạo computed cho tong tiền
totalPrice = computed(() =>
this.carts()
.filter((item) => item.active)
.reduce((sum, item) => sum + item.price * item.quantity, 0)
);
 onCheckout() {
  const selected = this.carts().filter(i => i.active);
  if (selected.length === 0) {
    alert('Vui lòng chọn sản phẩm để thanh toán.');
    return;
  }

  // 🔹 Tạo order object
  const order: Order = {
  id: Date.now().toString(),
  customerId: 'guest',
  customerName: 'Khách hàng',
  email: 'example@email.com',
  totalAmount: selected.reduce((sum, i) => sum + i.price * i.quantity, 0),
  status: 'processing', // ✅ bây giờ TS hiểu đúng literal type
  createdAt: new Date().toISOString(),
  items: selected.map(i => ({
    productId: i.productId,
    productName: i.title,
    quantity: i.quantity,
    price: i.price
  }))
};

  // 🔹 Gửi order lên server
  this.orderService.createOrder(order).subscribe({
    next: (res) => {
      // ✅ Xóa sản phẩm đã chọn khỏi giỏ
      this.cartService.carts.set(this.carts().filter(i => !i.active));
      this.cartService.saveCart();

      // ✅ Điều hướng tới trang checkout
      this.router.navigate(['/checkout', res.id]);
    },
    error: (err) => {
      console.error('❌ Lỗi tạo đơn hàng:', err);
      alert('Tạo đơn hàng thất bại!');
    }
  });
}
}
