import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../services/api';
import { DatePipe, DecimalPipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-order-checkout',
  standalone: true,
  imports: [RouterModule, CommonModule, DatePipe, DecimalPipe, FormsModule],
  templateUrl: './order-checkout.html',
  styleUrls: ['./order-checkout.css']
})
export class OrderCheckout implements OnInit {
  order: any = null;
  missingInfo = false;

  fullname = '';
  phone = '';
  email = '';
  address = '';

  constructor(
    private route: ActivatedRoute,
    private api: ApiService
  ) {}

  trackById(index: number, item: any): any {
    return item?.id || index;
  }

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('orderId');
    if (!orderId) return;

    this.api.getOrder(orderId).subscribe({
      next: (data: any) => {
        this.order = data;

        // Nếu thiếu thông tin khách hàng thì hiển thị form nhập
        if (!data || !data.fullname || !data.phone || !data.email || !data.address) {
          this.missingInfo = true;
          this.fullname = data?.fullname || '';
          this.phone = data?.phone || '';
          this.email = data?.email || '';
          this.address = data?.address || '';
        }
      },
      error: (err: any) => {
        console.error('Lỗi khi tải đơn hàng:', err);
        alert('Không tìm thấy đơn hàng hoặc xảy ra lỗi.');
      }
    });
  }

  submitInfo(): void {
    if (!this.fullname.trim() || !this.phone.trim() || !this.email.trim() || !this.address.trim()) {
      alert('Vui lòng nhập đầy đủ thông tin khách hàng.');
      return;
    }

    if (this.order) {
      const updatedData = {
        fullname: this.fullname,
        phone: this.phone,
        email: this.email,
        address: this.address
      };

      // ✅ Gọi API cập nhật đơn hàng
      this.api.updateOrder(this.order.id, updatedData).subscribe({
        next: (res: any) => {
          this.order = { ...this.order, ...updatedData };
          this.missingInfo = false;
          alert('Cập nhật thông tin đơn hàng thành công!');
        },
        error: (err: any) => {
          console.error('Lỗi cập nhật đơn hàng:', err);
          alert('Không thể cập nhật thông tin đơn hàng, vui lòng thử lại.');
        }
      });
    }
  }
}