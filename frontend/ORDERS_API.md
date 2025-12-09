# Orders API - Documentación para Frontend

## Descripción General

Sistema de gestión de pedidos/órdenes para diseños aprobados. Los usuarios pueden crear pedidos, y los administradores pueden gestionar el estado de los mismos.

## Estados de Orden (OrderStatus)

```typescript
enum OrderStatus {
  PENDING = 'PENDING',           // Pedido creado, esperando procesamiento
  PROCESSING = 'PROCESSING',      // En proceso de preparación
  IN_PRODUCTION = 'IN_PRODUCTION', // En producción
  SHIPPED = 'SHIPPED',            // Enviado
  DELIVERED = 'DELIVERED',        // Entregado
  CANCELLED = 'CANCELLED'         // Cancelado
}
```

### Transiciones de Estado Válidas

- `PENDING` → `PROCESSING` o `CANCELLED`
- `PROCESSING` → `IN_PRODUCTION` o `CANCELLED`
- `IN_PRODUCTION` → `SHIPPED` o `CANCELLED`
- `SHIPPED` → `DELIVERED`
- `DELIVERED` y `CANCELLED` son estados finales

## Tipos TypeScript

```typescript
// Tipos para el frontend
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
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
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

export interface CreateOrderDTO {
  designId: number;
  quantity?: number; // Default: 1
  totalPrice: number;
  shippingAddress?: string;
  notes?: string;
}

export interface UpdateOrderStatusDTO {
  status: OrderStatus;
  trackingNumber?: string;
  notes?: string;
}
```

## Endpoints API

### Base URL
```
http://localhost:3000/api/orders
```

Todos los endpoints requieren autenticación con JWT Bearer Token:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 1. Crear Pedido
**POST** `/api/orders`

Crea un nuevo pedido para un diseño aprobado. Solo el dueño del diseño puede crear un pedido.

**Permisos:** CLIENT, DESIGNER, ADMIN

**Request Body:**
```json
{
  "designId": 42,
  "quantity": 1,
  "totalPrice": 29.99,
  "shippingAddress": "Calle Principal 123, Ciudad",
  "notes": "Entrega por la mañana"
}
```

**Response 201:**
```json
{
  "id": 1,
  "userId": 5,
  "designId": 42,
  "status": "PENDING",
  "quantity": 1,
  "totalPrice": 29.99,
  "shippingAddress": "Calle Principal 123, Ciudad",
  "trackingNumber": null,
  "notes": "Entrega por la mañana",
  "createdAt": "2025-12-09T10:00:00.000Z",
  "updatedAt": "2025-12-09T10:00:00.000Z"
}
```

**Errores:**
- `400`: Diseño no encontrado o no está aprobado
- `401`: No autorizado
- `403`: No eres el dueño del diseño

---

## 2. Obtener Mis Pedidos
**GET** `/api/orders/user/me`

Obtiene todos los pedidos del usuario autenticado con información detallada.

**Permisos:** CLIENT, DESIGNER, ADMIN

**Response 200:**
```json
{
  "orders": [
    {
      "id": 1,
      "userId": 5,
      "designId": 42,
      "status": "PROCESSING",
      "quantity": 1,
      "totalPrice": 29.99,
      "shippingAddress": "Calle Principal 123",
      "trackingNumber": null,
      "notes": "Entrega urgente",
      "createdAt": "2025-12-09T10:00:00.000Z",
      "updatedAt": "2025-12-09T11:30:00.000Z",
      "user": {
        "id": 5,
        "email": "user@example.com",
        "name": "Juan Pérez"
      },
      "design": {
        "id": 42,
        "color": "#FF5733",
        "imageUrl": "/uploads/design42.png",
        "status": "APPROVED",
        "product": {
          "id": 1,
          "name": "Camiseta Premium",
          "price": 29.99
        }
      }
    }
  ],
  "total": 1
}
```

---

## 3. Obtener Pedido por ID
**GET** `/api/orders/:id`

Obtiene un pedido específico. Los usuarios solo pueden ver sus propios pedidos, los admins pueden ver todos.

**Permisos:** CLIENT (propios), DESIGNER, ADMIN

**Response 200:**
```json
{
  "id": 1,
  "userId": 5,
  "designId": 42,
  "status": "SHIPPED",
  "quantity": 1,
  "totalPrice": 29.99,
  "shippingAddress": "Calle Principal 123",
  "trackingNumber": "TRACK123456",
  "notes": "Enviado con DHL",
  "createdAt": "2025-12-09T10:00:00.000Z",
  "updatedAt": "2025-12-09T14:00:00.000Z",
  "user": { ... },
  "design": { ... }
}
```

**Errores:**
- `403`: No autorizado para ver este pedido
- `404`: Pedido no encontrado

---

## 4. Obtener Pedidos Pendientes (Admin/Designer)
**GET** `/api/orders/pending/all`

Lista todos los pedidos con estado PENDING. Solo para administradores y diseñadores.

**Permisos:** DESIGNER, ADMIN

**Response 200:**
```json
{
  "orders": [ /* array de OrderWithRelations */ ],
  "total": 5
}
```

**Errores:**
- `403`: Prohibido (no tienes permisos)

---

## 5. Obtener Todos los Pedidos (Admin/Designer)
**GET** `/api/orders/all?status=PROCESSING`

Lista todos los pedidos, con filtro opcional por estado.

**Permisos:** DESIGNER, ADMIN

**Query Params:**
- `status` (opcional): PENDING | PROCESSING | IN_PRODUCTION | SHIPPED | DELIVERED | CANCELLED

**Response 200:**
```json
{
  "orders": [ /* array de OrderWithRelations */ ],
  "total": 12
}
```

---

## 6. Actualizar Estado de Pedido (Admin/Designer)
**PATCH** `/api/orders/:id/status`

Actualiza el estado de un pedido. Valida las transiciones de estado.

**Permisos:** DESIGNER, ADMIN

**Request Body:**
```json
{
  "status": "SHIPPED",
  "trackingNumber": "TRACK123456",
  "notes": "Enviado con DHL Express"
}
```

**Response 200:**
```json
{
  "id": 1,
  "userId": 5,
  "designId": 42,
  "status": "SHIPPED",
  "quantity": 1,
  "totalPrice": 29.99,
  "shippingAddress": "Calle Principal 123",
  "trackingNumber": "TRACK123456",
  "notes": "Enviado con DHL Express",
  "createdAt": "2025-12-09T10:00:00.000Z",
  "updatedAt": "2025-12-09T15:00:00.000Z"
}
```

**Errores:**
- `400`: Transición de estado inválida
- `403`: Sin permisos
- `404`: Pedido no encontrado

---

## 7. Cancelar Pedido
**PATCH** `/api/orders/:id/cancel`

Cancela un pedido. Los usuarios pueden cancelar sus propios pedidos PENDING o PROCESSING. Los admins pueden cancelar cualquier pedido.

**Permisos:** CLIENT (propios), DESIGNER, ADMIN

**Response 200:**
```json
{
  "id": 1,
  "status": "CANCELLED",
  // ... resto de campos
}
```

**Errores:**
- `400`: No se puede cancelar (estado no permitido)
- `403`: Sin permisos
- `404`: Pedido no encontrado

---

## Ejemplo de Implementación Frontend

### Service para Orders

```typescript
// src/api/services/orderService.ts
import axios from 'axios';
import type { Order, OrderWithRelations, CreateOrderDTO, UpdateOrderStatusDTO, OrderStatus } from '../types/order';

const API_BASE = 'http://localhost:3000/api/orders';

export const orderService = {
  // Crear pedido
  async createOrder(data: CreateOrderDTO): Promise<Order> {
    const response = await axios.post(API_BASE, data, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.data;
  },

  // Obtener mis pedidos
  async getMyOrders(): Promise<{ orders: OrderWithRelations[], total: number }> {
    const response = await axios.get(`${API_BASE}/user/me`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.data;
  },

  // Obtener pedido por ID
  async getOrderById(id: number): Promise<OrderWithRelations> {
    const response = await axios.get(`${API_BASE}/${id}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.data;
  },

  // Obtener todos los pedidos (Admin)
  async getAllOrders(status?: OrderStatus): Promise<{ orders: OrderWithRelations[], total: number }> {
    const url = status ? `${API_BASE}/all?status=${status}` : `${API_BASE}/all`;
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.data;
  },

  // Obtener pedidos pendientes (Admin)
  async getPendingOrders(): Promise<{ orders: OrderWithRelations[], total: number }> {
    const response = await axios.get(`${API_BASE}/pending/all`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.data;
  },

  // Actualizar estado (Admin)
  async updateOrderStatus(id: number, data: UpdateOrderStatusDTO): Promise<Order> {
    const response = await axios.patch(`${API_BASE}/${id}/status`, data, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.data;
  },

  // Cancelar pedido
  async cancelOrder(id: number): Promise<Order> {
    const response = await axios.patch(`${API_BASE}/${id}/cancel`, {}, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.data;
  },
};

function getToken(): string {
  return localStorage.getItem('token') || '';
}
```

### Componente de Vista de Pedidos (Usuario)

```tsx
// src/pages/MyOrders.tsx
import { useEffect, useState } from 'react';
import { orderService } from '../api/services/orderService';
import type { OrderWithRelations } from '../types/order';

export default function MyOrders() {
  const [orders, setOrders] = useState<OrderWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const { orders } = await orderService.getMyOrders();
      setOrders(orders);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    if (!confirm('¿Cancelar este pedido?')) return;

    try {
      await orderService.cancelOrder(orderId);
      loadOrders(); // Recargar lista
    } catch (error) {
      console.error('Error cancelling order:', error);
    }
  };

  if (loading) return <div>Cargando...</div>;

  return (
    <div>
      <h1>Mis Pedidos</h1>
      {orders.map(order => (
        <div key={order.id} className="order-card">
          <h3>Pedido #{order.id}</h3>
          <p>Estado: <strong>{order.status}</strong></p>
          <p>Producto: {order.design.product.name}</p>
          <p>Color: {order.design.color}</p>
          <p>Cantidad: {order.quantity}</p>
          <p>Total: ${order.totalPrice}</p>
          {order.trackingNumber && (
            <p>Tracking: {order.trackingNumber}</p>
          )}
          <p>Fecha: {new Date(order.createdAt).toLocaleDateString()}</p>

          {(order.status === 'PENDING' || order.status === 'PROCESSING') && (
            <button onClick={() => handleCancelOrder(order.id)}>
              Cancelar Pedido
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
```

### Panel de Admin para Gestionar Pedidos

```tsx
// src/pages/AdminOrders.tsx
import { useEffect, useState } from 'react';
import { orderService } from '../api/services/orderService';
import type { OrderWithRelations, OrderStatus } from '../types/order';

export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderWithRelations[]>([]);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | undefined>();

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    try {
      const { orders } = await orderService.getAllOrders(filterStatus);
      setOrders(orders);
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const handleUpdateStatus = async (orderId: number, newStatus: OrderStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, {
        status: newStatus,
        notes: `Estado actualizado a ${newStatus}`
      });
      loadOrders();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error: ' + error.response?.data?.error);
    }
  };

  return (
    <div>
      <h1>Gestión de Pedidos</h1>

      {/* Filtros */}
      <select onChange={(e) => setFilterStatus(e.target.value as OrderStatus || undefined)}>
        <option value="">Todos</option>
        <option value="PENDING">Pendientes</option>
        <option value="PROCESSING">En Proceso</option>
        <option value="IN_PRODUCTION">En Producción</option>
        <option value="SHIPPED">Enviados</option>
        <option value="DELIVERED">Entregados</option>
        <option value="CANCELLED">Cancelados</option>
      </select>

      {/* Lista de pedidos */}
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Producto</th>
            <th>Estado</th>
            <th>Total</th>
            <th>Fecha</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id}>
              <td>#{order.id}</td>
              <td>{order.user.email}</td>
              <td>{order.design.product.name}</td>
              <td>{order.status}</td>
              <td>${order.totalPrice}</td>
              <td>{new Date(order.createdAt).toLocaleDateString()}</td>
              <td>
                {order.status === 'PENDING' && (
                  <button onClick={() => handleUpdateStatus(order.id, 'PROCESSING')}>
                    Procesar
                  </button>
                )}
                {order.status === 'PROCESSING' && (
                  <button onClick={() => handleUpdateStatus(order.id, 'IN_PRODUCTION')}>
                    Producir
                  </button>
                )}
                {order.status === 'IN_PRODUCTION' && (
                  <button onClick={() => handleUpdateStatus(order.id, 'SHIPPED')}>
                    Enviar
                  </button>
                )}
                {order.status === 'SHIPPED' && (
                  <button onClick={() => handleUpdateStatus(order.id, 'DELIVERED')}>
                    Entregar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

## Notas Importantes

1. **Validación de Diseño Aprobado**: Solo se pueden crear pedidos para diseños con estado `APPROVED`
2. **Autorización**: Los usuarios CLIENT solo pueden ver/gestionar sus propios pedidos
3. **Transiciones de Estado**: El backend valida que las transiciones sean válidas
4. **Cancelación**: Solo se pueden cancelar pedidos en estados `PENDING` o `PROCESSING`
5. **Tracking Number**: Se agrega automáticamente cuando el pedido pasa a estado `SHIPPED`

## Swagger UI

La documentación interactiva está disponible en:
```
http://localhost:3000/api-docs
```
