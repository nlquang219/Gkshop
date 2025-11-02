import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from '../interfaces/book';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) { }

  getBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.baseUrl}/books`);
  }
  getBook(id: string): Observable<Book> {
    return this.http.get<Book>(`${this.baseUrl}/books/${id}`);
  }
  createBook(book: Book): Observable<Book> {
    return this.http.post<Book>(`${this.baseUrl}/books`, book);
  }
  updateBook(id: string, book: Book): Observable<Book> {
    return this.http.put<Book>(`${this.baseUrl}/books/${id}`, book);
  }

  deleteBook(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/books/${id}`);
  }
  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/categories`);
  }
// --- Employees ---
  getEmployees(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/employees`);
  }
  getEmployee(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/employees/${id}`);
  }
  createEmployee(emp: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/employees`, emp);
  }
  updateEmployee(id: string, emp: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/employees/${id}`, emp);
  }
  deleteEmployee(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/employees/${id}`);
  }

  // --- Customers ---
  getCustomers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/customers`);
  }
  getCustomer(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/customers/${id}`);
  }
  createCustomer(cust: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/customers`, cust);
  }
  updateCustomer(id: string, cust: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/customers/${id}`, cust);
  }
  deleteCustomer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/customers/${id}`);
  }

  getOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/orders`);
  }
  getOrder(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/orders/${id}`);
  }
  deleteOrder(orderId: number) {
  return this.http.delete(`${this.baseUrl}/orders/${orderId}`);
}
  updateOrder(orderId: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/orders/${orderId}`, data);
  }
  createOrder(order: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/orders`, order);
  }
  updateOrderStatus(orderId: number, status: string) {
  return this.http.patch(`${this.baseUrl}/orders/${orderId}`, { status });
}
}