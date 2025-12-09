import { useEffect, useState } from 'react';
import { ordersAPI } from '../services/api';

const STATUS_LABELS = {
  PENDING: 'Pendiente',
  PROCESSING: 'En Proceso',
  IN_PRODUCTION: 'En Producción',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado'
};

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  IN_PRODUCTION: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800'
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await ordersAPI.getMyOrders();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      alert('Error al cargar pedidos: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!confirm('¿Seguro que deseas cancelar este pedido?')) return;

    try {
      await ordersAPI.cancel(orderId);
      alert('Pedido cancelado exitosamente');
      loadOrders();
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Error al cancelar: ' + (error.response?.data?.error || error.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Mis Pedidos</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">No tienes pedidos aún</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold">Pedido #{order.id}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Producto</p>
                    <p className="font-medium">{order.design?.product?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Color</p>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded border border-gray-300"
                        style={{ backgroundColor: order.design?.color }}
                      />
                      <span>{order.design?.color || 'N/A'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Cantidad</p>
                    <p className="font-medium">{order.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="font-medium text-lg">${order.totalPrice}</p>
                  </div>
                </div>

                {order.shippingAddress && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">Dirección de envío</p>
                    <p>{order.shippingAddress}</p>
                  </div>
                )}

                {order.trackingNumber && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">Número de seguimiento</p>
                    <p className="font-mono">{order.trackingNumber}</p>
                  </div>
                )}

                {order.notes && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">Notas</p>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                )}

                {(order.status === 'PENDING' || order.status === 'PROCESSING') && (
                  <div className="mt-4 pt-4 border-t">
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                    >
                      Cancelar Pedido
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
