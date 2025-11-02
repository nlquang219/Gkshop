import { Component, signal } from '@angular/core';
import { User } from '../../interfaces/user';
import { Employee } from '../../interfaces/employees';
import { Auth } from '../auth';
import { EmployeeService } from '../../services/employee';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-employess',
  imports: [FormsModule],
  templateUrl: './employess.html',
  styleUrl: './employess.css'
})
export class Employess {
  // signals (tracking list, không dùng cho form detail)
  editingId = signal<string | null>(null);
  formUser: User | null = null;
  formEmployee: Employee | null = null;
  
  constructor(public authService: Auth, private employeeService: EmployeeService) {}

  get users() {
    return this.employeeService.users();
  }
  get employees() {
    return this.employeeService.employees();
  }

  getEmployee = (userId: string) => this.employees.find((emp) => emp.id == userId);

  handleAdd() {
    // Find new unique id
    const maxId = Math.max(0, ...this.users.map(u => Number(u.id) || 0));
    const newId = (maxId + 1).toString();
    this.formUser = {
      id: newId,
      username: '',
      password: '123456',
      role: 'user',
      islocked: true,
      permissions: ['create'],
      email: '',
    };
    this.formEmployee = {
      id: newId,
      image: '/image/avatar.jpg',
      fullname: '',
      email: '',
      phone: '',
      address: '',
    };
    this.editingId.set(null);
  }

  handleEdit(id: string) {
    const user = this.users.find((u) => u.id === id);
    const employee = this.employees.find((e) => e.id === id);
    if (user && employee) {
      this.formUser = { ...user };
      this.formEmployee = { ...employee };
      this.editingId.set(id);
    }
  }

  handleSave() {
    if (this.formUser && this.formEmployee) {
      if (this.editingId()) {
        // EDIT
        this.employeeService.updateUser(this.formUser);
        this.employeeService.updateEmployee(this.formEmployee);
      } else {
        // ADD
        this.employeeService.addUser(this.formUser);
        this.employeeService.addEmployee(this.formEmployee);
      }
    }
    this.handleCancel();
  }

  handleCancel() {
    this.formUser = null;
    this.formEmployee = null;
    this.editingId.set(null);
  }

  handleDelete(id: string) {
    if (confirm('Bạn chắc chắn sẽ xóa employee không?')) {
      this.employeeService.deleteUserId(id);
      // Service sẽ tự xóa employee theo user
    }
  }

  handleImageChange(event: any, isEdit = false) {
    const file = event.target.files[0];
    if (!file) return;
    const imagePath = '/image/' + file.name;
    if (isEdit && this.formEmployee) {
      this.formEmployee.image = imagePath;
    } else if (!isEdit && this.formEmployee) {
      this.formEmployee.image = imagePath;
    }
  }
}
