import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [checking, setChecking] = useState(true);
  const [orderId, setOrderId] = useState(null);

  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      checkPaymentStatus();
    }
  }, [sessionId]);

  const checkPaymentStatus = async () => {
    let attempts = 0;
    const maxAttempts = 5;

    const poll = async () => {
      if (attempts >= maxAttempts) {
        setChecking(false);
        toast.error('No se pudo verificar el estado del pago');
        return;
      }

      try {
        const response = await api.get(`/payments/status/${sessionId}`);

        if (response.data.payment_status === 'paid') {
          // Find order by session_id
          const ordersResponse = await api.get('/orders');
          const order = ordersResponse.data.find(
            (o) => o.payment_session_id === sessionId
          );

          if (order) {
            setOrderId(order.id);
          }

          clearCart();
          setChecking(false);
          toast.success('¡Pago exitoso!');
          return;
        }

        attempts++;
        setTimeout(poll, 2000);
      } catch (error) {
        console.error('Error checking payment:', error);
        attempts++;
        setTimeout(poll, 2000);
      }
    };

    poll();
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <Card className="w-full max-w-md">
          <CardContent className="p-12 text-center">
            <Loader2 className="h-16 w-16 animate-spin text-tangerine mx-auto mb-4" />
            <p className="text-lg">Verificando pago...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] px-6">
      <Card className="w-full max-w-md">
        <CardContent className="p-12 text-center">
          <CheckCircle className="h-20 w-20 text-success mx-auto mb-6" />
          <h1 className="font-heading text-3xl font-bold mb-3">
            ¡Pago exitoso!
          </h1>
          <p className="text-gray-600 mb-8">
            Tu pedido ha sido confirmado y será procesado pronto.
          </p>
          <div className="space-y-3">
            {orderId && (
              <Button
                onClick={() => navigate(`/order/${orderId}`)}
                className="w-full bg-tangerine hover:bg-tangerine/90 h-12 rounded-xl font-semibold"
              >
                Ver Pedido
              </Button>
            )}
            <Button
              onClick={() => navigate('/dashboard')}
              variant="outline"
              className="w-full h-12 rounded-xl font-semibold"
            >
              Volver al Inicio
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;