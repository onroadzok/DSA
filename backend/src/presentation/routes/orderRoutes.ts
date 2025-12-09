// DSA/backend/src/presentation/routes/orderRoutes.ts

import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';
import { Role } from '../../domain/entities/User';

const router = Router();
const orderController = new OrderController();

/**
 * @swagger
 * components:
 *   schemas:
 *     OrderCreate:
 *       type: object
 *       required: [designId, totalPrice]
 *       properties:
 *         designId:
 *           type: integer
 *           description: ID del diseño aprobado
 *           example: 42
 *         quantity:
 *           type: integer
 *           description: Cantidad de productos
 *           example: 1
 *           default: 1
 *         totalPrice:
 *           type: number
 *           format: float
 *           description: Precio total del pedido
 *           example: 29.99
 *         shippingAddress:
 *           type: string
 *           description: Dirección de envío
 *           example: "Calle Principal 123, Ciudad"
 *         notes:
 *           type: string
 *           description: Notas adicionales
 *           example: "Entrega por la mañana"
 *
 *     OrderStatusUpdate:
 *       type: object
 *       required: [status]
 *       properties:
 *         status:
 *           type: string
 *           enum: [PENDING, PROCESSING, IN_PRODUCTION, SHIPPED, DELIVERED, CANCELLED]
 *           description: Nuevo estado del pedido
 *         trackingNumber:
 *           type: string
 *           description: Número de seguimiento (opcional)
 *           example: "TRACK123456"
 *         notes:
 *           type: string
 *           description: Notas sobre el cambio de estado
 *           example: "Enviado con DHL"
 *
 *     OrderDetail:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         userId:
 *           type: integer
 *           example: 5
 *         designId:
 *           type: integer
 *           example: 42
 *         status:
 *           type: string
 *           enum: [PENDING, PROCESSING, IN_PRODUCTION, SHIPPED, DELIVERED, CANCELLED]
 *           example: PENDING
 *         quantity:
 *           type: integer
 *           example: 1
 *         totalPrice:
 *           type: number
 *           format: float
 *           example: 29.99
 *         shippingAddress:
 *           type: string
 *           example: "Calle Principal 123"
 *         trackingNumber:
 *           type: string
 *           example: "TRACK123456"
 *         notes:
 *           type: string
 *           example: "Entrega urgente"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         user:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *             email:
 *               type: string
 *             name:
 *               type: string
 *         design:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *             color:
 *               type: string
 *             imageUrl:
 *               type: string
 *             status:
 *               type: string
 *             product:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 price:
 *                   type: number
 *
 * tags:
 *   - name: Orders
 *     description: Gestión de pedidos/órdenes
 */

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Crear un nuevo pedido
 *     description: Crea un pedido para un diseño aprobado
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OrderCreate'
 *     responses:
 *       '201':
 *         description: Pedido creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderDetail'
 *       '400':
 *         description: Error de validación
 *       '401':
 *         description: No autorizado
 */
router.post('/', authMiddleware, orderController.create);

/**
 * @swagger
 * /orders/user/me:
 *   get:
 *     summary: Obtener pedidos del usuario autenticado
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Lista de pedidos del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 orders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/OrderDetail'
 *                 total:
 *                   type: integer
 *       '401':
 *         description: No autorizado
 */
router.get('/user/me', authMiddleware, orderController.getUserOrders);

/**
 * @swagger
 * /orders/pending/all:
 *   get:
 *     summary: Obtener todos los pedidos pendientes
 *     description: Solo accesible para ADMIN y DESIGNER
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Lista de pedidos pendientes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 orders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/OrderDetail'
 *                 total:
 *                   type: integer
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: Prohibido
 */
router.get(
  '/pending/all',
  authMiddleware,
  requireRole(Role.DESIGNER, Role.ADMIN),
  orderController.getPendingOrders
);

/**
 * @swagger
 * /orders/all:
 *   get:
 *     summary: Obtener todos los pedidos
 *     description: Solo accesible para ADMIN y DESIGNER. Soporta filtrado por status query param.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, PROCESSING, IN_PRODUCTION, SHIPPED, DELIVERED, CANCELLED]
 *         description: Filtrar por estado
 *     responses:
 *       '200':
 *         description: Lista de pedidos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 orders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/OrderDetail'
 *                 total:
 *                   type: integer
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: Prohibido
 */
router.get(
  '/all',
  authMiddleware,
  requireRole(Role.DESIGNER, Role.ADMIN),
  orderController.getAllOrders
);

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Obtener un pedido por ID
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pedido
 *     responses:
 *       '200':
 *         description: Pedido encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderDetail'
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: Prohibido
 *       '404':
 *         description: Pedido no encontrado
 */
router.get('/:id', authMiddleware, orderController.getById);

/**
 * @swagger
 * /orders/{id}/status:
 *   patch:
 *     summary: Actualizar estado de un pedido
 *     description: Solo accesible para ADMIN y DESIGNER
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pedido
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OrderStatusUpdate'
 *     responses:
 *       '200':
 *         description: Estado actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderDetail'
 *       '400':
 *         description: Error de validación o transición inválida
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: Prohibido
 *       '404':
 *         description: Pedido no encontrado
 */
router.patch(
  '/:id/status',
  authMiddleware,
  requireRole(Role.DESIGNER, Role.ADMIN),
  orderController.updateStatus
);

/**
 * @swagger
 * /orders/{id}/cancel:
 *   patch:
 *     summary: Cancelar un pedido
 *     description: Usuarios pueden cancelar sus propios pedidos pendientes/en proceso. Admins pueden cancelar cualquier pedido.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pedido
 *     responses:
 *       '200':
 *         description: Pedido cancelado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderDetail'
 *       '400':
 *         description: No se puede cancelar el pedido
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: Prohibido
 *       '404':
 *         description: Pedido no encontrado
 */
router.patch('/:id/cancel', authMiddleware, orderController.cancelOrder);

export default router;
