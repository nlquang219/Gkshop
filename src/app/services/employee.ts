import { Injectable, signal } from '@angular/core';
import { User, USERS } from '../interfaces/user';
import { Employee, EMPLOYEES } from '../interfaces/employees';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
 private apiUrl = 'http://localhost:3000';
  
  private _users = signal<User[]>([]);
  private _employees = signal<Employee[]>([]);

  constructor(private http: HttpClient) {
    this.loadData();
  }

  // 🚀 Lấy dữ liệu ban đầu
  loadData() {
    this.http.get<User[]>(`${this.apiUrl}/users`).subscribe(users => this._users.set(users));
    this.http.get<Employee[]>(`${this.apiUrl}/employees`).subscribe(emps => this._employees.set(emps));
  }

  // Getter cho signals
  users = () => this._users();
  employees = () => this._employees();

  // 🟢 Thêm
  addUser(user: User) {
    this.http.post<User>(`${this.apiUrl}/users`, user).subscribe(u => {
      this._users.update(list => [...list, u]);
    });
  }

  addEmployee(employee: Employee) {
    this.http.post<Employee>(`${this.apiUrl}/employees`, employee).subscribe(e => {
      this._employees.update(list => [...list, e]);
    });
  }

  // 🟡 Sửa
  updateUser(user: User) {
    this.http.put<User>(`${this.apiUrl}/users/${user.id}`, user).subscribe(updated => {
      this._users.update(list => list.map(u => (u.id === user.id ? updated : u)));
    });
  }

  updateEmployee(employee: Employee) {
    this.http.put<Employee>(`${this.apiUrl}/employees/${employee.id}`, employee).subscribe(updated => {
      this._employees.update(list => list.map(e => (e.id === employee.id ? updated : e)));
    });
  }

  // 🔴 Xóa (chỉ admin mới được)
  deleteUserId(id: string) {
    const role = localStorage.getItem('role');
    if (role !== 'admin') {
      alert('❌ Bạn không có quyền xóa nhân viên!');
      return;
    }

    this.http.delete(`${this.apiUrl}/users/${id}`).subscribe(() => {
      this._users.update(list => list.filter(u => u.id !== id));

      // Tự động xóa nhân viên cùng id
      this.http.delete(`${this.apiUrl}/employees/${id}`).subscribe(() => {
        this._employees.update(list => list.filter(e => e.id !== id));
      });
    });
  }
}
