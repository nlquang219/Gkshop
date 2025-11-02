import { Router } from '@angular/router';
import { Component, computed, EventEmitter, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Bookservice } from '../services/bookservice';
import { RouterModule } from '@angular/router';
import { CartService } from '../services/cart-service';
import { Auth } from '../auth/auth';

@Component({
  selector: 'app-header',
  imports: [FormsModule,RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
constructor(private bookService: Bookservice, private cartService: CartService
  , private authService: Auth
){
}
searchString: string = '';
username= computed(() => this.authService.user()?.username);
countCart = computed(() => this.cartService.getUserCart().length);
isLoggedIn = computed(() => this.authService.isLoggedIn());
onSearch() {
  this.bookService.setSearchTerm(this.searchString);
}

onLogout() { 
  this.authService.logout();
}
} 


