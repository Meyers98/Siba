import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { LogOut, MapPin, Package, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const [availableRes, myOrdersRes] = await Promise.all([
        api.get('/orders/available'),
        api.get('/orders')
      ]);
      setAvailableOrders(availableRes.data);
      setMyOrders(myOrdersRes.data);
    } catch (error) {
      toast.error('Error al cargar órdenes');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignOrder = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/assign`);
      toast.success('Orden asignada exitosamente');
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al asignar orden');
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status?status=${status}`);
      toast.success('Estado actualizado');
      fetchOrders();
    } catch (error) {
      toast.error('Error al actualizar estado');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      assigned: 'bg-blue-100 text-blue-800',
      in_transit: 'bg-orange-100 text-orange-800',
      delivered: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-[#0F0F10] dark driver-ui">
      {/* Header */}
      <header className="bg-charcoal shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="font-driver text-2xl font-black text-white" data-testid="header-title">
            PANEL DOMICILIARIO
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-white font-bold">{user?.name}</span>
            <Button
              onClick={() => {
                logout();
                navigate('/');
              }}
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-charcoal"
              data-testid="logout-button"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="available" className="space-y-6">
          <TabsList className="bg-charcoal">
            <TabsTrigger value="available" className="font-driver font-bold" data-testid="tab-available">
              ORDENES DISPONIBLES ({availableOrders.length})
            </TabsTrigger>
            <TabsTrigger value="my-orders" className="font-driver font-bold" data-testid="tab-my-orders">
              MIS ORDENES ({myOrders.length})
            </TabsTrigger>
          </TabsList>

          {/* Available Orders */}
          <TabsContent value="available" className="space-y-4">
            {loading ? (
              <div className="text-center py-12 text-white">
                <p>Cargando órdenes...</p>
              </div>
            ) : availableOrders.length === 0 ? (
              <div className="text-center py-12 text-white">
                <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">No hay órdenes disponibles</p>
              </div>
            ) : (
              availableOrders.map((order) => (
                <Card
                  key={order.id}
                  className="bg-charcoal border-gray-700 text-white"
                  data-testid={`available-order-${order.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-driver text-xl font-bold mb-2">
                          {order.business_name}
                        </h3>
                        <p className="text-gray-400 flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {order.customer_address}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-driver text-2xl font-black text-success">
                          ${order.total.toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-400">
                          Domicilio: ${order.delivery_fee.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleAssignOrder(order.id)}
                      className="w-full bg-success hover:bg-success/90 font-driver font-bold h-12"
                      data-testid={`assign-order-${order.id}`}
                    >
                      ACEPTAR ORDEN
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* My Orders */}
          <TabsContent value="my-orders" className="space-y-4">
            {myOrders.length === 0 ? (
              <div className="text-center py-12 text-white">
                <CheckCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">No tienes órdenes asignadas</p>
              </div>
            ) : (
              myOrders.map((order) => (
                <Card
                  key={order.id}
                  className="bg-charcoal border-gray-700 text-white"
                  data-testid={`my-order-${order.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-driver text-xl font-bold">
                            {order.business_name}
                          </h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                            {order.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-gray-400 flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {order.customer_address}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Cliente: {order.customer_name} - {order.customer_phone}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-driver text-2xl font-black text-success">
                          ${order.total.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {order.status === 'assigned' && (
                      <Button
                        onClick={() => handleUpdateStatus(order.id, 'in_transit')}
                        className="w-full bg-tangerine hover:bg-tangerine/90 font-driver font-bold h-12"
                        data-testid={`start-delivery-${order.id}`}
                      >
                        INICIAR ENTREGA
                      </Button>
                    )}

                    {order.status === 'in_transit' && (
                      <Button
                        onClick={() => handleUpdateStatus(order.id, 'delivered')}
                        className="w-full bg-success hover:bg-success/90 font-driver font-bold h-12"
                        data-testid={`complete-delivery-${order.id}`}
                      >
                        MARCAR COMO ENTREGADO
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default DriverDashboard;