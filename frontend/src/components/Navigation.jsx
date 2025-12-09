import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navigation = () => {
  const { user, logout, isAdmin, isDesigner } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navLinkClass = (path) =>
    `px-4 py-2 rounded-lg font-medium transition ${
      isActive(path)
        ? 'bg-blue-600 text-white'
        : 'text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center">
              <img src="/threejs.png" alt="Logo" className="h-8 w-8" />
              <span className="ml-2 text-xl font-bold text-gray-900">
                3D Configurator
              </span>
            </Link>

            <div className="hidden md:flex space-x-4">
              <Link to="/catalog" className={navLinkClass('/catalog')}>
                Catálogo
              </Link>
              <Link to="/my-designs" className={navLinkClass('/my-designs')}>
                Mis Diseños
              </Link>
              <Link to="/my-orders" className={navLinkClass('/my-orders')}>
                Mis Pedidos
              </Link>
              {isDesigner() && (
                <Link to="/orders" className={navLinkClass('/orders')}>
                  Gestión de Pedidos
                </Link>
              )}
              {isAdmin() && (
                <Link to="/admin/products" className={navLinkClass('/admin/products')}>
                  Gestión de Productos
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {user && (
              <div className="text-sm text-gray-700">
                <span className="font-medium">{user.name || user.email}</span>
                <span className="ml-2 text-xs text-gray-500 capitalize">
                  ({user.role.toLowerCase()})
                </span>
              </div>
            )}
            <button
              onClick={logout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
