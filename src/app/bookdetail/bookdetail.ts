import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RouterModule } from '@angular/router';
import { Bookservice } from '../services/bookservice';
import { CartService } from '../services/cart-service';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-bookdetail',
  standalone: true,
  imports: [RouterModule, DecimalPipe],
  templateUrl: './bookdetail.html',
  styleUrl: './bookdetail.css'
})
export class Bookdetail implements OnInit{
  bookId = signal<string>('');
  quantity= signal(1);
  constructor(public bookService: Bookservice, private route: ActivatedRoute, private cartService: CartService) {}
  ngOnInit(): void {
    this.route.paramMap.subscribe((p) => { 
      let id= p.get('id');
      if(id) {
        this.bookId.set(id);
        this.bookService.fetchBookById(id);
      }
    });
    if(typeof window !== 'undefined') { 
      window.scrollTo(0,0);
    }
  }
  get bookDetail() {
    return this.bookService.bookDetail();
  }
  discountPrice(price: number, discount: number) {
    return price - price * (discount / 100);
  }
  decreaseQuantity() { this.quantity.update((q) => (q > 1 ? (q = q -1) : q)); }
  increaseQuantity() { this.quantity.update((q) => q + 1); }
  addToCart() { 
    if (this.bookDetail) 
      this.cartService.addToCart(this.bookDetail, this.quantity());
  }
}
