import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  getUserCart() {
    return this.carts();
  }
  carts = signal<any[]>([]);
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.loadCart();
  }
  loadCart() {
    if (isPlatformBrowser(this.platformId)) {
      const cartData = localStorage.getItem('cart');
      let loaded = cartData ? JSON.parse(cartData) : [];
      // Đảm bảo mỗi cart item phải có trường active
      loaded = loaded.map((item:any) => ({
        ...item,
        active: typeof item.active === 'boolean' ? item.active : false
      }));
      this.carts.set(loaded);
    }
  }
  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.carts()));
  }
  getCart() {
    return this.carts();
  }
  addToCart(product: any, quantity: number) {
    const existingProduct = this.carts().find((item) => item.productId === product.id);
    if (existingProduct) {
      this.carts.update((cartItems) =>
        cartItems.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item
        )
      );
    } else {
      this.carts.update((cartItems) => [
        ...cartItems,
        {
          id: 'c' + (cartItems.length + 1),
          productId: product.id,
          title: product.title,
          price: product.price,
          quantity,
          image: product.image,
          discount: product.discount,
          active: false,
        },
      ]);
    }
    this.saveCart();
    alert(` Đa them ${quantity} san pham vao gio hàng! `);
    console.log('save cart service', this.carts());
    console.log(JSON.parse(localStorage.getItem('cart')!));
  }
  
  updateQuantity(item: any, quantity: number): void {
    this.carts.update((cartItems) =>
      cartItems.map((cartItem) => (cartItem.id === item.id ? { ...cartItem, quantity } : cartItem))
    );
    this.saveCart();
    console.log('Update qty:', this.carts());
  }
  removeCart(item: any): void {
    this.carts.set(this.carts().filter((cartItem) => cartItem.id !== item.id));
    this.saveCart();
  }
  toggleActive(item: any): void {
    this.carts.update((cartItems) =>
      cartItems.map((cartItem) =>
        cartItem.id === item.id ? { ...cartItem, active: !cartItem.active } : cartItem
      )
    );
    this.saveCart();
  }
  toggleActiveAll(active: boolean) {
    this.carts.update((cartItems) => cartItems.map((item) => ({ ...item, active })));
    this.saveCart();
  }
  clearCart() {
    this.carts.set([]);
    this.saveCart();
  }
  checkoutSelected() {
    const selected = this.carts().filter((item) => item.active);
    if (selected.length === 0) {
      return { success: false, total: 0 };
    }
    const total = selected.reduce((sum, item) => sum + item.price * item.quantity, 0);
    // Remove selected items from cart
    this.carts.set(this.carts().filter((item) => !item.active));
    this.saveCart();
    return { success: true, total };
  }
}
