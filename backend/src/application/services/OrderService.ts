import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { IDesignRepository } from '../../domain/repositories/IDesignRepository';
import {
  Order,
  CreateOrderDTO,
  UpdateOrderDTO,
  OrderWithRelations,
  OrderFilter,
  OrderStatus,
} from '../../domain/entities/Order';
import { Role } from '../../domain/entities/User';
import { DesignStatus } from '../../domain/entities/Design';

export class OrderService {
  constructor(
    private orderRepository: IOrderRepository,
    private designRepository: IDesignRepository
  ) {}

  async createOrder(data: CreateOrderDTO): Promise<Order> {
    // Validate design exists and is approved
    const design = await this.designRepository.findById(data.designId);
    if (!design) {
      throw new Error('Design not found');
    }

    if (design.status !== DesignStatus.APPROVED) {
      throw new Error('Can only create orders for approved designs');
    }

    // Validate user owns the design
    if (design.userId !== data.userId) {
      throw new Error('Unauthorized to create order for this design');
    }

    return this.orderRepository.create(data);
  }

  async getOrderById(id: number, userId: number, userRole: Role): Promise<OrderWithRelations> {
    const order = await this.orderRepository.findByIdWithRelations(id);

    if (!order) {
      throw new Error('Order not found');
    }

    // Authorization: users can only see their own orders unless they are admin
    if (userRole === Role.CLIENT && order.userId !== userId) {
      throw new Error('Unauthorized to view this order');
    }

    return order;
  }

  async getUserOrders(userId: number): Promise<OrderWithRelations[]> {
    return this.orderRepository.findAllWithRelations({ userId });
  }

  async getAllOrders(filter?: OrderFilter, userRole?: Role): Promise<OrderWithRelations[]> {
    // Only admins can see all orders
    if (userRole !== Role.ADMIN && userRole !== Role.DESIGNER) {
      throw new Error('Unauthorized to view all orders');
    }

    return this.orderRepository.findAllWithRelations(filter);
  }

  async getPendingOrders(): Promise<OrderWithRelations[]> {
    return this.orderRepository.findAllWithRelations({ status: OrderStatus.PENDING });
  }

  async updateOrderStatus(
    id: number,
    status: OrderStatus,
    userId: number,
    userRole: Role,
    additionalData?: { trackingNumber?: string; notes?: string }
  ): Promise<Order> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      throw new Error('Order not found');
    }

    // Only admins and designers can update order status
    if (userRole !== Role.ADMIN && userRole !== Role.DESIGNER) {
      throw new Error('Unauthorized to update order status');
    }

    // Prevent updating cancelled orders
    if (order.status === OrderStatus.CANCELLED) {
      throw new Error('Cannot update cancelled orders');
    }

    // Validate status transitions
    this.validateStatusTransition(order.status, status);

    const updateData: UpdateOrderDTO = {
      status,
      ...additionalData,
    };

    return this.orderRepository.update(id, updateData);
  }

  async cancelOrder(id: number, userId: number, userRole: Role): Promise<Order> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      throw new Error('Order not found');
    }

    // Users can cancel their own pending orders, admins can cancel any order
    if (userRole === Role.CLIENT) {
      if (order.userId !== userId) {
        throw new Error('Unauthorized to cancel this order');
      }
      if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.PROCESSING) {
        throw new Error('Can only cancel pending or processing orders');
      }
    }

    return this.orderRepository.update(id, { status: OrderStatus.CANCELLED });
  }

  private validateStatusTransition(currentStatus: OrderStatus, newStatus: OrderStatus): void {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.IN_PRODUCTION, OrderStatus.CANCELLED],
      [OrderStatus.IN_PRODUCTION]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    const allowedStatuses = validTransitions[currentStatus];
    if (!allowedStatuses.includes(newStatus)) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }
  }
}
