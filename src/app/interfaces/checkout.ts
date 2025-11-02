// Interface for checkout payload
import { OrderItem } from './orders';

export interface CheckoutRequest {
 customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
}

export interface CheckoutResult {
  orderId: string;
}
