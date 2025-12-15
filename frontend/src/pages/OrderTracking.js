import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ArrowLeft, MapPin, Clock, CheckCircle, Package } from 'lucide-react';
import { toast } from 'sonner';

const OrderTracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ws, setWs] = useState(null);

  useEffect(() => {
    fetchOrder();
    connectWebSocket();

    return () => {
      if (ws) ws.close();
    };
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data);
    } catch (error) {
      toast.error('Error al cargar la orden');
    } finally {
      setLoading(false);
    }
  };

  const connectWebSocket = () => {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProtocol}//${window.location.host.replace('3000', '8001')}/ws/orders/${id}`;

    const websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
      console.log('WebSocket connected');
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log('Received update:', data);

      if (data.type === 'status_update') {
        setOrder((prev) => ({ ...prev, status: data.status }));
        toast.info(`Estado actualizado: ${data.status}`);
      } else if (data.type === 'location_update') {
        setOrder((prev) => ({
          ...prev,
          driver_location: { lat: data.latitude, lng: data.longitude }
        }));
      } else if (data.type === 'order_assigned') {
        setOrder((prev) => ({ ...prev, driver_name: data.driver_name, status: 'assigned' }));
        toast.success(`Domiciliario asignado: ${data.driver_name}`);
      }
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    websocket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    setWs(websocket);
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { label: 'Pendiente', icon: Clock, color: 'text-yellow-600' },
      assigned: { label: 'Asignado', icon: CheckCircle, color: 'text-blue-600' },
      in_transit: { label: 'En camino', icon: Package, color: 'text-tangerine' },
      delivered: { label: 'Entregado', icon: CheckCircle, color: 'text-success' },
      cancelled: { label: 'Cancelado', icon: Clock, color: 'text-red-600' }
    };
    return statusMap[status] || statusMap.pending;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Orden no encontrada</p>
      </div>
    );
  }

  const statusInfo = getStatusInfo(order.status);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="ghost"
            data-testid="back-button"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Volver
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <h1 className="font-heading text-3xl font-bold" data-testid="order-title">
          Pedido #{order.id.slice(0, 8)}
        </h1>

        {/* Status */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full bg-gray-100 ${statusInfo.color}`}>
                <StatusIcon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Estado: {statusInfo.label}</h3>
                {order.driver_name && (
                  <p className="text-gray-600">Domiciliario: {order.driver_name}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map Placeholder */}
        {order.status === 'in_transit' && order.driver_location && (
          <Card>
            <CardContent className="p-0">
              <div className="h-64 bg-gray-200 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-12 w-12 text-tangerine mx-auto mb-2" />
                  <p className="text-gray-600">Mapa de seguimiento</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Lat: {order.driver_location.lat.toFixed(6)}, Lng: {order.driver_location.lng.toFixed(6)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">Detalles del pedido</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Negocio</span>
                <span className="font-semibold">{order.business_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Dirección de entrega</span>
                <span className="font-semibold">{order.customer_address}</span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="text-gray-600">Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Domicilio</span>
                <span>${order.delivery_fee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total</span>
                <span className="text-tangerine">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Items */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold mb-4">Productos</h3>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between pb-3 border-b last:border-b-0">
                  <div>
                    <p className="font-semibold">{item.quantity}x {item.name || `Producto ${index + 1}`}</p>
                    <p className="text-sm text-gray-600">${item.price.toFixed(2)} c/u</p>
                  </div>
                  <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrderTracking;