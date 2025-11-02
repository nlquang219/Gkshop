import { Injectable, signal } from '@angular/core';
import { ApiService } from './api';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Book } from '../interfaces/book';

@Injectable({ providedIn: 'root' })
export class Bookservice {
  private baseUrl = 'http://localhost:3000/books'; // 🔹 đổi thành API của bạn
  private productsSubject = new BehaviorSubject<any[]>([]);
  products$ = this.productsSubject.asObservable();
  searchTerm$ = new BehaviorSubject<string>('');

  constructor(private http: HttpClient) {}
setSearchTerm(term: string) {
  this.searchTerm$.next(term);
}
  // ✅ Lấy tất cả sản phẩm
  getAllBooks(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl).pipe(
      tap(data => this.productsSubject.next(data))
    );
  }
  bookDetail = signal<any>(null);
  // ✅ Tìm kiếm sản phẩm (gọi API có query)
  searchBooks(keyword: string) {
    const query = keyword.trim();
    const url = query
      ? `${this.baseUrl}?name_like=${encodeURIComponent(query)}`
      : this.baseUrl;

    this.http.get<any[]>(url).subscribe({
      next: data => this.productsSubject.next(data),
      error: err => {
        console.error('Search failed:', err);
        this.productsSubject.next([]);
      }
    });
  }
  fetchBookById(id: string) {
    this.http.get<any>(`${this.baseUrl}/${id}`).subscribe({
      next: (data) => this.bookDetail.set(data),
      error: (err) => {
        console.error('Không lấy được chi tiết sản phẩm:', err);
        this.bookDetail.set(null);
      },
    });
  }
   getProductById(id: number): Observable<Book | null> {
    return this.http.get<Book>(`${this.baseUrl}/${id}`).pipe(
      map(res => res || null)
    );
  }
}



