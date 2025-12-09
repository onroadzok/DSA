export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  IN_PRODUCTION = 'IN_PRODUCTION',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export interface Order {
  id: number;
  userId: number;
  designId: number;
  status: OrderStatus;
  quantity: number;
  totalPrice: number;
  shippingAddress: string | null;
  trackingNumber: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderDTO {
  userId: number;
  designId: number;
  quantity: number;
  totalPrice: number;
  shippingAddress?: string;
  notes?: string;
}

export interface UpdateOrderDTO {
  status?: OrderStatus;
  quantity?: number;
  totalPrice?: number;
  shippingAddress?: string;
  trackingNumber?: string;
  notes?: string;
}

export interface OrderWithRelations extends Order {
  user: {
    id: number;
    email: string;
    name: string | null;
  };
  design: {
    id: number;
    color: string;
    imageUrl: string;
    status: string;
    product: {
      id: number;
      name: string;
      price: number;
    };
  };
}

export interface OrderFilter {
  userId?: number;
  designId?: number;
  status?: OrderStatus;
  dateFrom?: Date;
  dateTo?: Date;
}
