import { Request, Response } from 'express';
import { OrderService } from '../../application/services/OrderService';
import { OrderRepository } from '../../infrastructure/repositories/OrderRepository';
import { DesignRepository } from '../../infrastructure/repositories/DesignRepository';
import { z } from 'zod';
import { OrderStatus } from '../../domain/entities/Order';

const createOrderSchema = z.object({
  designId: z.number().int().positive(),
  quantity: z.number().int().positive().default(1),
  totalPrice: z.number().positive(),
  shippingAddress: z.string().optional(),
  notes: z.string().optional(),
});

const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  trackingNumber: z.string().optional(),
  notes: z.string().optional(),
});

export class OrderController {
  private orderService: OrderService;

  constructor() {
    const orderRepository = new OrderRepository();
    const designRepository = new DesignRepository();
    this.orderService = new OrderService(orderRepository, designRepository);
  }

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const validatedData = createOrderSchema.parse(req.body);

      const order = await this.orderService.createOrder({
        ...validatedData,
        userId: req.userId,
      });

      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }

      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { id } = req.params;
      const order = await this.orderService.getOrderById(
        parseInt(id),
        req.userId,
        req.userRole
      );

      res.status(200).json(order);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Unauthorized to view this order') {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(404).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getUserOrders = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const orders = await this.orderService.getUserOrders(req.userId);

      res.status(200).json({
        orders,
        total: orders.length,
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getAllOrders = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.userRole) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { status } = req.query;
      const filter = status ? { status: status as OrderStatus } : undefined;

      const orders = await this.orderService.getAllOrders(filter, req.userRole);

      res.status(200).json({
        orders,
        total: orders.length,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Unauthorized to view all orders') {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getPendingOrders = async (req: Request, res: Response): Promise<void> => {
    try {
      const orders = await this.orderService.getPendingOrders();

      res.status(200).json({
        orders,
        total: orders.length,
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  updateStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { id } = req.params;
      const validatedData = updateOrderStatusSchema.parse(req.body);

      const order = await this.orderService.updateOrderStatus(
        parseInt(id),
        validatedData.status,
        req.userId,
        req.userRole,
        {
          trackingNumber: validatedData.trackingNumber,
          notes: validatedData.notes,
        }
      );

      res.status(200).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }

      if (error instanceof Error) {
        if (error.message === 'Unauthorized to update order status') {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: 'Internal server error' });
    }
  };

  cancelOrder = async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.userId || !req.userRole) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { id } = req.params;
      const order = await this.orderService.cancelOrder(
        parseInt(id),
        req.userId,
        req.userRole
      );

      res.status(200).json(order);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Unauthorized')) {
          res.status(403).json({ error: error.message });
          return;
        }
        res.status(400).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
