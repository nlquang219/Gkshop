// src/app/interfaces/orders.ts

export interface OrderItem {
  productId: string;
  productName: string;  // ✅ Tên sản phẩm
  quantity: number;
  price: number;
  image?: string;
}

export interface Order {
  id: string;
  customerId?: string;       
  customerName: string;      
  email: string;
  phone?: string;            
  address?: string;
  fullname?: string;        
  subtotal?: number;         
  shipping?: number;         
  totalAmount: number;       
  total?: number;            

  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  items: OrderItem[];
}

export interface OrderFilter {
  status?: string;
  search?: string;
  page: number;
  limit: number;
}