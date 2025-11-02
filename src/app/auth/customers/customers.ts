import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customers';
import { ApiService } from '../../services/api';

const EMPTY_CUSTOMER: any = { id: '',
username: '',
password: '',
fullname: '',
phone: '',
email: '',
address: '', role: 'customer', islocked: false,
};

@Component({
  selector: 'app-customers',
  imports: [FormsModule],
  templateUrl: './customers.html',
  styleUrl: './customers.css'
})
export class Customers {
  customers = signal<any[]>([]);
  // ----
  formNewCustomer: any = { id: '', username: '', password: '', fullname: '', phone: '', email: '', address: '', islocked: false, role: 'customer' };
  // ----
  newCustomer = signal<any>({
    username: '',
    password: '',
    fullname: '',
    phone: '',
    email: '',
    address: '',
    islocked: false
  });

  // id đang chỉnh sửa (null nếu ko đang edit)
  editingId = signal<string | null>(null);
  // buffer để sửa
  editBuffer = signal<any>(null);

  // quản lý hiển thị password theo id hoặc 'new'
  private showPasswordsSignal = signal<Record<string, boolean>>({});
  // helper để template dùng showPasswords()
  showPasswords = () => this.showPasswordsSignal();

  constructor(private api: ApiService) {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.api.getCustomers().subscribe({
      next: data => this.customers.set(data || []),
      error: err => {
        console.error('Load customers error', err);
        this.customers.set([]);
      }
    });
  }

  addCustomer(): void {
    const c = { ...this.formNewCustomer };
    if (!c.username?.trim() || !c.password) {
      alert('Username và password không được để trống');
      return;
    }
    // created_at optional
    c.created_at = new Date().toISOString();
    this.api.createCustomer(c).subscribe({
      next: created => {
        this.customers.update(list => [...list, created]);
        this.formNewCustomer = { id: '', username: '', password: '', fullname: '', phone: '', email: '', address: '', islocked: false, role: 'customer' };
        // hide password for new
        const pw = this.showPasswords();
        delete pw['new'];
        this.showPasswordsSignal.set({ ...pw });
      },
      error: err => console.error('Create customer error', err)
    });
  }

  editCustomer(id: string): void {
    const found = this.customers().find(c => String(c.id) === String(id));
    if (!found) return;
    this.editBuffer.set({ ...found });
    this.editingId.set(String(id));
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editBuffer.set(null);
  }

  updateCustomer(): void {
    const updated = this.editBuffer();
    if (!updated || !updated.id) return;
    if (!updated.username?.trim()) {
      alert('Username không được bỏ trống');
      return;
    }
    this.api.updateCustomer(String(updated.id), updated).subscribe({
      next: res => {
        this.customers.update(list => list.map(i => String(i.id) === String(res.id) ? res : i));
        this.cancelEdit();
      },
      error: err => console.error('Update customer error', err)
    });
  }

  deleteCustomer(id: string): void {
    if (!confirm('Bạn chắc chắn muốn xóa customer này?')) return;
    this.api.deleteCustomer(String(id)).subscribe({
      next: () => {
        this.customers.update(list => list.filter(c => String(c.id) !== String(id)));
        if (this.editingId() === String(id)) this.cancelEdit();
      },
      error: err => console.error('Delete customer error', err)
    });
  }

  togglePasswordVisibility(key: string): void {
    const map = { ...this.showPasswords() };
    map[key] = !map[key];
    this.showPasswordsSignal.set(map);
  }
}