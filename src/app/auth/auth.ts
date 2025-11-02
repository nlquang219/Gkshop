
import { Injectable, signal, PLATFORM_ID, Inject, computed } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { User, USERS } from '../interfaces/user';
import { StorageService } from '../services/storage';
import { EmployeeService } from '../services/employee';
import { CustomerService } from '../services/customers';
@Injectable({
  providedIn: 'root'
})

export class Auth {
  user = signal<any | null>(null);
  // users = signal<User[]>([]);
  users = computed(() => this.employeeService.users());
  customers = computed(() => this.customerService.customers());
  constructor(
    private StorageService: StorageService,
    private router: Router,
    private employeeService: EmployeeService,
    private customerService: CustomerService
  ) {
    this.user.set(StorageService.get<User>('currentUser'));
    // this.users.set(storageService.get<any>('user') || USERS);
  }
  Signin(username: string, password: string): boolean {
     const found =
    this.users().find((u) => u.username === username && u.password === password) ||
      this.customers().find((c) => c.username === username && c.password === password);
    if (!found) {
      return false; 
    }
    if (found.islocked) {
    alert('Tài khoản của bạn đã bị khóa.'); 
    return false;
  }
  
    const inferredPermissions = (found as any).permissions && Array.isArray((found as any).permissions)
      ? (found as any).permissions
      : (found.role === 'admin' ? ['create', 'update', 'delete'] : []);
    const currentUser = {
      id: found.id,
      username: found.username,
      role: found.role ?? 'customer',
      permissions: inferredPermissions,
    };
    this.StorageService.set('currentUser', currentUser); this.user.set(currentUser);
    return true;
  }

  logout(): void {

    this.StorageService.remove('currentUser');
    this.StorageService.remove('cart');
    this.user.set(null);
    this.router.navigate(['/login']);
  }
  getCurrentUser(): User | null {
    return this.user(); 
  }

  getCurrentUserRole(): string | null {
    return this.user()?.role ?? null;
  }
  isLoggedIn(): boolean {
    return this.user() !== null;
  }
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    if (user.role === 'admin') return true; // admin has all permissions
    return user.permissions?.includes(permission) ?? false;
  }
}



