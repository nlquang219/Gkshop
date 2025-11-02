import { CommonModule } from '@angular/common';
import { Component, computed, NgModule, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Bookservice } from '../services/bookservice';
import { RouterModule } from '@angular/router';
import { Book } from '../interfaces/book';
import { ApiService } from '../services/api';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
  standalone: true
})
export class Home implements OnInit {
  books = signal<Book[]>([]);
  itemsPerPage = 8;
   pagedBooks = signal<Book[]>([]);
  categories: any[] = [];
  filteredBooks = signal<Book[]>([]);
searchTerm = signal('');
  items = [
    { image: '/image/carousel1.jpg' },
    { image: '/image/carousel2.jpg' },
    { image: '/image/carousel3.webp' }
  ];
  currentIndex = signal(0);
  intervalId: any = null;
  isSliding = signal(false);
  selectedCategory: string = 'TẤT CẢ EBOOK';

  constructor(public bookService: Bookservice, private apiService: ApiService) { }

 ngOnInit() {
  this.bookService.products$.subscribe((data) => {
    this.books.set(data);
    this.filteredBooks.set(data); // Lưu toàn bộ để lọc
    this.applyFilters();
  });

  this.bookService.getAllBooks().subscribe();
  this.loadCategories();
  this.startAutoSlide();
}
  loadBooks() {
    this.apiService.getBooks().subscribe(data => {
      this.books.set(data);
      this.updatePagedBooks();
    });
  }
   updatePagedBooks() {
  const startIndex = (this.currentPage() - 1) * this.itemsPerPage;
  const endIndex = startIndex + this.itemsPerPage;
  this.pagedBooks.set(this.filteredBooks().slice(startIndex, endIndex));
}
  isActive(page: number): boolean {
    return this.currentPage() === page;
  }
  applyFilters() {
  let filtered = this.books();

  // Lọc theo danh mục
  if (this.selectedCategory !== 'TẤT CẢ EBOOK') {
    filtered = filtered.filter(book => book.author === this.selectedCategory);
  }

  // Lọc theo từ khóa tìm kiếm
  const keyword = this.searchTerm().trim().toLowerCase();
  if (keyword) {
    filtered = filtered.filter(book =>
      book.title.toLowerCase().includes(keyword)
    );
  }

  this.filteredBooks.set(filtered);
  this.currentPage.set(1);
  this.updatePagedBooks();
}
  // Chuyển trang
  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.updatePagedBooks();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  selectCategory(category: string) {
  this.selectedCategory = category;
  this.applyFilters();
}
  loadCategories() {
    this.apiService.getCategories().subscribe(data => {
      this.categories = data;
    });
  }

  // === CAROUSEL FUNCTIONS ===
  nextSlide() {
    if (this.isSliding()) return;
    this.isSliding.set(true);
    setTimeout(() => this.isSliding.set(false), 500);
    this.currentIndex.update(i => (i + 1) % this.items.length);
  }

  prevSlide() {
    if (this.isSliding()) return;
    this.isSliding.set(true);
    setTimeout(() => this.isSliding.set(false), 500);
    this.currentIndex.update(i => (i - 1 + this.items.length) % this.items.length);
  }

  goToSlide(index: number) {
    if (this.isSliding() || index === this.currentIndex()) return;
    this.isSliding.set(true);
    setTimeout(() => this.isSliding.set(false), 500);
    this.currentIndex.set(index);
  }

  startAutoSlide() {
    this.intervalId = setInterval(() => this.nextSlide(), 4000);
  }

  stopAutoSlide() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
  
  discountPrice(price: number, discount: number) {
    return price - price * (discount / 100);
  }
  //Số trang hiện tại
  currentPage = signal(1);
  //số sách mỗi trang
  pageSize = signal(4);
  //Tính tổng số trang
totalPages = computed(() => 
    Math.ceil(
      (this.selectedCategory === 'TẤT CẢ EBOOK' 
        ? this.books().length 
        : this.books().filter(book => book.author === this.selectedCategory).length) 
      / this.pageSize()
    )
  );
  //Danh sách trong trang hiện tại
  // pagedBooks = computed(() => {
  //   const start = (this.currentPage() - 1) * this.pageSize();
  //   const end = start + this.pageSize();
  //   return this.bookService.allBooks().slice(start, end);
  // });

  getPagination(): any[] {
    const pageNumbers: (number | string)[] = [];
    const totalPagesValue = this.totalPages();

    if (totalPagesValue <= 5) {
      // Hiển thị tất cả các trang
      for (let i = 1; i <= totalPagesValue; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Luôn hiển thị trang 1
      pageNumbers.push(1);

      const currentPage = this.currentPage();

      if (currentPage > 3) {
        pageNumbers.push(' ... ');
      }

      // Xác định dải số trang ở giữa
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPagesValue - 1, currentPage + 1);

      // Đảm bảo không bị trùng với trang 1 hoặc trang cuối
      if (currentPage <= 3) {
        start = 2;
        end = Math.min(3, totalPagesValue - 1);
      } else if (currentPage >= totalPagesValue - 2) {
        start = Math.max(totalPagesValue - 2, 2);
        end = totalPagesValue - 1;
      }

      for (let i = start; i <= end; i++) {
        pageNumbers.push(i);
      }

      if (currentPage < totalPagesValue - 2) {
        pageNumbers.push(' ... ');
      }

      // Luôn hiển thị trang cuối nếu có hơn 1 trang
      if (totalPagesValue > 1) {
        pageNumbers.push(totalPagesValue);
      }
    }

    return pageNumbers;
  }

  // Cập nhật trang hiện tại
  setCurrentPage(page: number | string): void {
    if (typeof page === 'number' && 
        page > 0 && 
        page <= this.totalPages() && 
        page !== this.currentPage()) {
      this.currentPage.set(page);
      this.updatePagedBooks();
    }
  }
}
