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

const NEXT_STATUS = {
  PENDING: 'PROCESSING',
  PROCESSING: 'IN_PRODUCTION',
  IN_PRODUCTION: 'SHIPPED',
  SHIPPED: 'DELIVERED'
};

const NEXT_STATUS_LABEL = {
  PENDING: 'Procesar',
  PROCESSING: 'Producir',
  IN_PRODUCTION: 'Enviar',
  SHIPPED: 'Marcar Entregado'
};

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await ordersAPI.getAll(filterStatus || undefined);
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      alert('Error al cargar pedidos: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, currentStatus) => {
    const newStatus = NEXT_STATUS[currentStatus];
    if (!newStatus) return;

    try {
      await ordersAPI.updateStatus(orderId, {
        status: newStatus,
        notes: `Estado actualizado a ${STATUS_LABELS[newStatus]}`
      });
      alert('Estado actualizado exitosamente');
      loadOrders();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error al actualizar: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleAddTracking = async (orderId) => {
    const trackingNumber = prompt('Ingrese el número de seguimiento:');
    if (!trackingNumber) return;

    try {
      await ordersAPI.updateStatus(orderId, {
        status: 'SHIPPED',
        trackingNumber,
        notes: 'Número de seguimiento agregado'
      });
      alert('Número de seguimiento agregado');
      loadOrders();
    } catch (error) {
      console.error('Error adding tracking:', error);
      alert('Error: ' + (error.response?.data?.error || error.message));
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Pedidos</h1>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos</option>
            <option value="PENDING">Pendientes</option>
            <option value="PROCESSING">En Proceso</option>
            <option value="IN_PRODUCTION">En Producción</option>
            <option value="SHIPPED">Enviados</option>
            <option value="DELIVERED">Entregados</option>
            <option value="CANCELLED">Cancelados</option>
          </select>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">No hay pedidos</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Producto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">#{order.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div>
                        <div className="font-medium">{order.user?.name || 'N/A'}</div>
                        <div className="text-gray-500">{order.user?.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {order.design?.product?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">${order.totalPrice}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        {NEXT_STATUS[order.status] && order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, order.status)}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-xs"
                          >
                            {NEXT_STATUS_LABEL[order.status]}
                          </button>
                        )}
                        {order.status === 'IN_PRODUCTION' && !order.trackingNumber && (
                          <button
                            onClick={() => handleAddTracking(order.id)}
                            className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs"
                          >
                            + Tracking
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
