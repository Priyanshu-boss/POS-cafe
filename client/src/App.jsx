import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FloorPlan from './pages/FloorPlan';
import POS from './pages/POS';
import KitchenDisplay from './pages/KitchenDisplay';
import OrderTracking from './pages/OrderTracking';
import RevenueReport from './pages/RevenueReport';
import OrderHistory from './pages/OrderHistory';
import ManageProducts from './pages/ManageProducts';
import POSSettings from './pages/POSSettings';
import SessionManager from './pages/SessionManager';
import CustomerDisplay from './pages/CustomerDisplay';
import SelfOrder from './pages/SelfOrder';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login"   element={<Login />} />
      <Route path="/signup"  element={<Login />} />
      <Route path="/track"   element={<OrderTracking />} />
      <Route path="/display" element={<CustomerDisplay />} />
      <Route path="/order"   element={<SelfOrder />} />

      {/* Protected Routes */}
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/floor" replace />} />

          <Route path="dashboard"         element={<Dashboard />} />
          <Route path="dashboard/revenue" element={<RevenueReport />} />
          <Route path="dashboard/orders"  element={<OrderHistory />} />
          <Route path="floor"             element={<FloorPlan />} />
          <Route path="pos"               element={<POS />} />
          <Route path="kitchen"           element={<KitchenDisplay />} />
          <Route path="products"          element={<ManageProducts />} />
          <Route path="settings"          element={<POSSettings />} />
          <Route path="session"           element={<SessionManager />} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
