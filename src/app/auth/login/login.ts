import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {


 username = '';
  password = '';
  error = '';
  showPassword: boolean = false;
  // constructor(private authService: Auth, private router: Router) {}
  authService = inject(AuthService);
  router = inject(Router);
  passWordVisibility() {
    this.showPassword = !this.showPassword;
  }

 onSignin() {
  const username = this.username.trim();
  const password = this.password.trim();

  this.authService.login(username, password).subscribe({
    next: (user) => {
      if (!user) {
        this.error = 'Sai tên đăng nhập hoặc mật khẩu';
        return;
      }

      // Lưu token và role
      localStorage.setItem('token', user.token);
      localStorage.setItem('role', user.role);

      if (user.role === 'admin' || user.role === 'employee') {
        this.router.navigate(['dashboard']);
      } else {
        this.router.navigate(['']);
      }
    },
    error: (err) => {
      this.error = err.error?.message || 'Đăng nhập thất bại';
    }
  });
}
}