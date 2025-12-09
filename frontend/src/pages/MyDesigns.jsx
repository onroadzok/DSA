import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { designsAPI, ordersAPI } from '../services/api';
import { DESIGN_STATUSES } from '../types/api';
import { fadeAnimation } from '../config/motion';

const MyDesigns = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyDesigns();
  }, []);

  const fetchMyDesigns = async () => {
    try {
      setLoading(true);
      const data = await designsAPI.getMyDesigns();
      setDesigns(data.designs || []);
      setError('');
    } catch (err) {
      setError('Error al cargar tus diseños');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (designId) => {
    if (!confirm('¿Estás seguro de eliminar este diseño?')) return;

    try {
      await designsAPI.delete(designId);
      setDesigns(designs.filter((d) => d.id !== designId));
    } catch (err) {
      alert('Error al eliminar el diseño');
      console.error(err);
    }
  };

  const handleCreateOrder = async (design) => {
    const quantity = prompt('¿Cuántas unidades deseas ordenar?', '1');
    if (!quantity || isNaN(quantity) || quantity < 1) return;

    const shippingAddress = prompt('Ingresa tu dirección de envío:');
    if (!shippingAddress) return;

    try {
      const totalPrice = design.product.price * parseInt(quantity);
      await ordersAPI.create({
        designId: design.id,
        quantity: parseInt(quantity),
        totalPrice,
        shippingAddress,
      });
      alert('¡Pedido creado exitosamente!');
      navigate('/my-orders');
    } catch (err) {
      alert('Error al crear el pedido: ' + (err.response?.data?.error || err.message));
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[status]}`}
      >
        {DESIGN_STATUSES[status]}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div {...fadeAnimation}>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Mis Diseños</h1>
          <p className="text-gray-600 mb-8">Gestiona tus diseños personalizados</p>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : designs.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow-md">
              <svg
                className="mx-auto h-24 w-24 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-gray-500 text-lg mt-4">No tienes diseños guardados</p>
              <p className="text-gray-400 text-sm mt-2">
                Ve al catálogo y crea tu primer diseño
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {designs.map((design) => (
                <motion.div
                  key={design.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="aspect-square bg-gray-100 flex items-center justify-center">
                    {design.imageUrl ? (
                      <img
                        src={design.imageUrl}
                        alt={`Diseño ${design.id}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-gray-400">
                        <svg
                          className="w-24 h-24"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {design.product?.name || 'Producto'}
                      </h3>
                      {getStatusBadge(design.status)}
                    </div>

                    <p className="text-sm text-gray-500 capitalize mb-2">
                      {design.product?.category}
                    </p>

                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm text-gray-600">Color:</span>
                      <div
                        className="w-6 h-6 rounded-full border-2 border-gray-300"
                        style={{ backgroundColor: design.color }}
                      />
                    </div>

                    <p className="text-xs text-gray-400 mb-4">
                      Creado: {new Date(design.createdAt).toLocaleDateString()}
                    </p>

                    <div className="flex gap-2">
                      {design.status === 'APPROVED' && (
                        <button
                          onClick={() => handleCreateOrder(design)}
                          className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-600 transition duration-200"
                        >
                          Ordenar
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(design.id)}
                        className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition duration-200"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default MyDesigns;
