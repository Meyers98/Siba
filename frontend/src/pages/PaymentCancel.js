import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { XCircle } from 'lucide-react';

const PaymentCancel = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] px-6">
      <Card className="w-full max-w-md">
        <CardContent className="p-12 text-center">
          <XCircle className="h-20 w-20 text-red-500 mx-auto mb-6" />
          <h1 className="font-heading text-3xl font-bold mb-3">
            Pago Cancelado
          </h1>
          <p className="text-gray-600 mb-8">
            Tu pago fue cancelado. Puedes intentar de nuevo cuando estés listo.
          </p>
          <div className="space-y-3">
            <Button
              onClick={() => navigate('/cart')}
              className="w-full bg-tangerine hover:bg-tangerine/90 h-12 rounded-xl font-semibold"
            >
              Volver al Carrito
            </Button>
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

export default PaymentCancel;