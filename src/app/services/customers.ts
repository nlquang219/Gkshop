
import { Injectable, signal } from '@angular/core';
import { Customer, CUSTOMERS } from '../interfaces/customers';
import { StorageService } from './storage';
import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private baseUrl = 'http://localhost:3000/customers'; // ✅ chuẩn RESTful (số nhiều)
  private customersKey = 'customer';
  customers = signal<Customer[]>([]);

  constructor(private storageService: StorageService, private http: HttpClient) {
    this.customers.set(storageService.getOrCreate(this.customersKey, CUSTOMERS));
  }

  /** 🔹 Lấy tất cả khách hàng (local) */
  getCustomers(): Customer[] {
    return this.customers();
  }

  /** 🔹 Lấy khách hàng theo email (API) */
 getCustomerByUsername(username: string): Observable<any | null> {
  return this.http.get<any[]>(`${this.baseUrl}?username=${username}`).pipe(
    map(res => (res.length > 0 ? res[0] : null))
  );
}
  getCustomerByEmail(email: string): Observable<any | null> {
  return this.http.get<any[]>(`${this.baseUrl}?email=${email}`).pipe(
    map(res => (res.length > 0 ? res[0] : null))
  );
}

  /** 🔹 Cập nhật tổng số đơn hàng và chi tiêu (API) */
  patchCustomerTotals(id: string, data: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/${id}`, data);
  }

  /** 🔹 Thêm khách hàng mới vào API (cho CheckoutService) */
  createCustomer(data: any): Observable<any> {
    return this.http.post(this.baseUrl, data);
  }

  /** 🔹 Lấy khách hàng theo id (local) */
  getCustomerId(id: string): any | undefined {
    return this.customers().find((c) => c.id === id);
  }

  /** 🔹 Thêm khách hàng mới (local) */
  addCustomer(customer: Customer) {
    this.customers.update((list) => {
      const updated = [...list, customer];
      this.storageService.set(this.customersKey, updated);
      return updated;
    });
  }

  /** 🔹 Cập nhật khách hàng (local) */
  updateCustomer(updated: any) {
    this.customers.update((c) => c.map((x) => (x.id === updated.id ? updated : x)));
    this.storageService.set(this.customersKey, this.customers());
  }

  /** 🔹 Xóa khách hàng (local) */
  removeCustomer(id: string) {
    this.customers.update((list) => {
      const updated = list.filter((c) => c.id !== id);
      this.storageService.set(this.customersKey, updated);
      return updated;
    });
  }
}