import {
  Order,
  CreateOrderDTO,
  UpdateOrderDTO,
  OrderWithRelations,
  OrderFilter,
} from '../entities/Order';

export interface IOrderRepository {
  create(data: CreateOrderDTO): Promise<Order>;
  findById(id: number): Promise<Order | null>;
  findByIdWithRelations(id: number): Promise<OrderWithRelations | null>;
  findAll(filter?: OrderFilter): Promise<Order[]>;
  findAllWithRelations(filter?: OrderFilter): Promise<OrderWithRelations[]>;
  update(id: number, data: UpdateOrderDTO): Promise<Order>;
  delete(id: number): Promise<void>;
}
