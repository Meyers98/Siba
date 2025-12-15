import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { ArrowLeft, Trash2, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, business, updateQuantity, removeFromCart, getTotal, clearCart } = useCart();
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);

  const deliveryFee = business?.delivery_fee || 0;
  const subtotal = getTotal();
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!address) {
      toast.error('Por favor ingresa tu dirección de entrega');
      return;
    }

    if (cart.length === 0) {
      toast.error('Tu carrito está vacío');
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderResponse = await api.post('/orders', {
        business_id: business.id,
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price
        })),
        customer_address: address
      });

      const orderId = orderResponse.data.id;

      // Create checkout session
      const checkoutResponse = await api.post(
        `/payments/checkout?order_id=${orderId}&origin_url=${window.location.origin}`
      );

      // Redirect to Stripe
      window.location.href = checkoutResponse.data.url;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al procesar el pago');
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center px-6">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-bold mb-4">Tu carrito está vacío</h2>
          <p className="text-gray-600 mb-8">Agrega productos para continuar</p>
          <Button
            onClick={() => navigate('/dashboard')}
            className="bg-tangerine hover:bg-tangerine/90"
          >
            Explorar Negocios
          </Button>
        </div>
      </div>
    );
  }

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
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="font-heading text-3xl font-bold mb-8" data-testid="cart-title">
          Tu Carrito
        </h1>

        <div className="space-y-6">
          {/* Business Info */}
          {business && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-bold">Pedido de: {business.name}</h3>
              </CardContent>
            </Card>
          )}

          {/* Cart Items */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.product_id}
                    className="flex items-center gap-4 pb-4 border-b last:border-b-0"
                    data-testid={`cart-item-${item.product_id}`}
                  >
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="font-semibold">{item.name}</h4>
                      <p className="text-tangerine font-bold">
                        ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        variant="outline"
                        size="sm"
                        data-testid={`decrease-${item.product_id}`}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-semibold">
                        {item.quantity}
                      </span>
                      <Button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        variant="outline"
                        size="sm"
                        data-testid={`increase-${item.product_id}`}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      onClick={() => removeFromCart(item.product_id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      data-testid={`remove-${item.product_id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Delivery Address */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold mb-4">Dirección de entrega</h3>
              <Input
                type="text"
                placeholder="Calle 123 #45-67"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-12"
                data-testid="input-address"
              />
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Domicilio</span>
                  <span className="font-semibold">${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span>Total</span>
                  <span className="text-tangerine">${total.toFixed(2)}</span>
                </div>
              </div>
              <Button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full mt-6 bg-tangerine hover:bg-tangerine/90 h-12 rounded-xl font-semibold"
                data-testid="checkout-button"
              >
                {loading ? 'Procesando...' : 'Proceder al pago'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;