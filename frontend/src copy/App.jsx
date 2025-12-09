import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Canvas from './canvas';
import Customizer from './pages/Customizer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import MyDesigns from './pages/MyDesigns';
import ProductManagement from './pages/ProductManagement';
import MyOrders from './pages/MyOrders';
import OrderManagement from './pages/OrderManagement';
import Navigation from './components/Navigation';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return isAdmin() ? children : <Navigate to="/catalog" />;
};

const DesignerRoute = ({ children }) => {
  const { isDesigner, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return isDesigner() ? children : <Navigate to="/catalog" />;
};

const Layout = ({ children, showCanvas = false }) => {
  return (
    <>
      {children}
      {showCanvas && <Canvas />}
    </>
  );
};

const AuthenticatedLayout = ({ children, showCanvas = false }) => {
  return (
    <ProtectedRoute>
      <Navigation />
      {children}
      {showCanvas && <Canvas />}
    </ProtectedRoute>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <main className="app transition-all ease-in">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Layout><Login /></Layout>} />
            <Route path="/register" element={<Layout><Register /></Layout>} />

            {/* Protected routes */}
            <Route
              path="/catalog"
              element={
                <AuthenticatedLayout>
                  <Catalog />
                </AuthenticatedLayout>
              }
            />
            <Route
              path="/my-designs"
              element={
                <AuthenticatedLayout>
                  <MyDesigns />
                </AuthenticatedLayout>
              }
            />
            <Route
              path="/customizer"
              element={
                <AuthenticatedLayout showCanvas={true}>
                  <Customizer />
                </AuthenticatedLayout>
              }
            />

            {/* Order routes */}
            <Route
              path="/my-orders"
              element={
                <AuthenticatedLayout>
                  <MyOrders />
                </AuthenticatedLayout>
              }
            />

            {/* Designer routes */}
            <Route
              path="/orders"
              element={
                <DesignerRoute>
                  <Navigation />
                  <OrderManagement />
                </DesignerRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/products"
              element={
                <AdminRoute>
                  <Navigation />
                  <ProductManagement />
                </AdminRoute>
              }
            />

            {/* Legacy home route (for backwards compatibility) */}
            <Route
              path="/home"
              element={
                <Layout showCanvas={true}>
                  <Home />
                  <Customizer />
                </Layout>
              }
            />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="*" element={<Navigate to="/catalog" />} />
          </Routes>
        </main>
      </AuthProvider>
    </Router>
  );
}

export default App;
