import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import {
  Order,
  CreateOrderDTO,
  UpdateOrderDTO,
  OrderWithRelations,
  OrderFilter,
  OrderStatus,
} from '../../domain/entities/Order';
import prisma from '../database/prisma';

export class OrderRepository implements IOrderRepository {
  async create(data: CreateOrderDTO): Promise<Order> {
    const order = await prisma.order.create({
      data: {
        userId: data.userId,
        designId: data.designId,
        quantity: data.quantity,
        totalPrice: data.totalPrice,
        shippingAddress: data.shippingAddress,
        notes: data.notes,
        status: OrderStatus.PENDING,
      },
    });

    return this.mapToEntity(order);
  }

  async findById(id: number): Promise<Order | null> {
    const order = await prisma.order.findUnique({
      where: { id },
    });

    return order ? this.mapToEntity(order) : null;
  }

  async findByIdWithRelations(id: number): Promise<OrderWithRelations | null> {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        design: {
          select: {
            id: true,
            color: true,
            imageUrl: true,
            status: true,
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    return order ? this.mapToEntityWithRelations(order) : null;
  }

  async findAll(filter?: OrderFilter): Promise<Order[]> {
    const where: any = {};

    if (filter?.userId) {
      where.userId = filter.userId;
    }

    if (filter?.designId) {
      where.designId = filter.designId;
    }

    if (filter?.status) {
      where.status = filter.status;
    }

    if (filter?.dateFrom || filter?.dateTo) {
      where.createdAt = {};
      if (filter.dateFrom) {
        where.createdAt.gte = filter.dateFrom;
      }
      if (filter.dateTo) {
        where.createdAt.lte = filter.dateTo;
      }
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return orders.map(this.mapToEntity);
  }

  async findAllWithRelations(filter?: OrderFilter): Promise<OrderWithRelations[]> {
    const where: any = {};

    if (filter?.userId) {
      where.userId = filter.userId;
    }

    if (filter?.designId) {
      where.designId = filter.designId;
    }

    if (filter?.status) {
      where.status = filter.status;
    }

    if (filter?.dateFrom || filter?.dateTo) {
      where.createdAt = {};
      if (filter.dateFrom) {
        where.createdAt.gte = filter.dateFrom;
      }
      if (filter.dateTo) {
        where.createdAt.lte = filter.dateTo;
      }
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        design: {
          select: {
            id: true,
            color: true,
            imageUrl: true,
            status: true,
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map(this.mapToEntityWithRelations);
  }

  async update(id: number, data: UpdateOrderDTO): Promise<Order> {
    const updateData: any = {};

    if (data.status) updateData.status = data.status;
    if (data.quantity !== undefined) updateData.quantity = data.quantity;
    if (data.totalPrice !== undefined) updateData.totalPrice = data.totalPrice;
    if (data.shippingAddress !== undefined) updateData.shippingAddress = data.shippingAddress;
    if (data.trackingNumber !== undefined) updateData.trackingNumber = data.trackingNumber;
    if (data.notes !== undefined) updateData.notes = data.notes;

    const order = await prisma.order.update({
      where: { id },
      data: updateData,
    });

    return this.mapToEntity(order);
  }

  async delete(id: number): Promise<void> {
    await prisma.order.delete({
      where: { id },
    });
  }

  private mapToEntity(order: any): Order {
    return {
      id: order.id,
      userId: order.userId,
      designId: order.designId,
      status: order.status as OrderStatus,
      quantity: order.quantity,
      totalPrice: parseFloat(order.totalPrice.toString()),
      shippingAddress: order.shippingAddress,
      trackingNumber: order.trackingNumber,
      notes: order.notes,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  private mapToEntityWithRelations(order: any): OrderWithRelations {
    return {
      ...this.mapToEntity(order),
      user: order.user,
      design: {
        ...order.design,
        product: order.design.product,
      },
    };
  }
}
