import { Component, OnInit } from '@angular/core';
import { Order, OrderFilter } from '../interfaces/orders';
import { OrderService } from '../services/orders';
import { FormsModule } from '@angular/forms';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-orders',
  imports: [FormsModule, DatePipe, CurrencyPipe, CommonModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class OrdersComponent implements OnInit {
orders: Order[] = [];
  totalOrders = 0;
  currentPage = 1;
  pageSize = 10;
  searchTerm = '';
  selectedStatus = '';

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const filter: OrderFilter = {
      status: this.selectedStatus || undefined,
      search: this.searchTerm || undefined,
      page: this.currentPage,
      limit: this.pageSize
    };

    this.orderService.getOrders(filter).subscribe(result => {
      this.orders = result.data;
      this.totalOrders = result.total;
    });
  }

  applyFilter(): void {
    this.currentPage = 1;
    this.loadOrders();
  }

  refresh(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.currentPage = 1;
    this.loadOrders();
  }

  viewOrder(id: string): void {
    alert(`Xem chi tiết đơn hàng: ${id}`);
  }

  updateStatus(id: string, status: Order['status']): void {
    this.orderService.updateOrderStatus(id, status).subscribe(success => {
      if (success) {
        this.loadOrders();
        alert(`Cập nhật trạng thái đơn hàng ${id} thành công!`);
      }
    });
  }

  // Pagination
  get totalPages(): number {
    return Math.ceil(this.totalOrders / this.pageSize);
  }

  getPages(): number[] {
    const pages = [];
    const maxPagesToShow = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    let end = Math.min(this.totalPages, start + maxPagesToShow - 1);

    if (end - start + 1 < maxPagesToShow) {
      start = Math.max(1, end - maxPagesToShow + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadOrders();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadOrders();
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadOrders();
  }

  getStatusClass(status: Order['status']): string {
    switch (status) {
      case 'pending': return 'badge-status-pending';
      case 'processing': return 'badge-status-processing';
      case 'shipped': return 'badge-status-shipped';
      case 'delivered': return 'badge-status-delivered';
      case 'cancelled': return 'badge-status-cancelled';
      default: return '';
    }
  }

  getStatusLabel(status: Order['status']): string {
    switch (status) {
      case 'pending': return 'Đang chờ';
      case 'processing': return 'Đang xử lý';
      case 'shipped': return 'Đã giao hàng';
      case 'delivered': return 'Đã nhận';
      case 'cancelled': return 'Đã hủy';
      default: return 'Không xác định';
    }
  }
}
