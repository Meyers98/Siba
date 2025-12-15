import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ShoppingBag, Truck, Clock } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Hero Section */}
      <div className="relative h-screen overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg)',
            backgroundBlendMode: 'overlay'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6">
          <h1
            className="font-heading text-5xl sm:text-6xl lg:text-8xl font-extrabold text-white mb-6 tracking-tight"
            data-testid="hero-title"
          >
            Todo lo que necesitas
            <br />
            <span className="text-tangerine">a tu puerta</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/90 mb-12 max-w-2xl">
            Comida, supermercado, farmacia y más. Recibe tus pedidos en minutos.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={() => navigate('/register?role=client')}
              className="bg-tangerine hover:bg-tangerine/90 text-white h-14 px-8 text-lg rounded-xl font-semibold shadow-lg"
              data-testid="register-client-btn"
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              Pedir Ahora
            </Button>
            <Button
              onClick={() => navigate('/register?role=driver')}
              variant="outline"
              className="bg-white/10 backdrop-blur-sm border-white text-white hover:bg-white/20 h-14 px-8 text-lg rounded-xl font-semibold"
              data-testid="register-driver-btn"
            >
              <Truck className="mr-2 h-5 w-5" />
              Ser Domiciliario
            </Button>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-heading text-4xl sm:text-5xl font-bold text-center mb-16 tracking-tight">
            ¿Por qué elegirnos?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg hover-lift" data-testid="feature-speed">
              <div className="w-16 h-16 bg-tangerine/10 rounded-xl flex items-center justify-center mb-6">
                <Clock className="h-8 w-8 text-tangerine" />
              </div>
              <h3 className="font-heading text-2xl font-bold mb-3">Rápido</h3>
              <p className="text-gray-600">
                Entregas en 30-45 minutos. Tu pedido llega caliente y fresco.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg hover-lift" data-testid="feature-variety">
              <div className="w-16 h-16 bg-tangerine/10 rounded-xl flex items-center justify-center mb-6">
                <ShoppingBag className="h-8 w-8 text-tangerine" />
              </div>
              <h3 className="font-heading text-2xl font-bold mb-3">Variedad</h3>
              <p className="text-gray-600">
                Restaurantes, supermercados, farmacias y más en un solo lugar.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg hover-lift" data-testid="feature-tracking">
              <div className="w-16 h-16 bg-tangerine/10 rounded-xl flex items-center justify-center mb-6">
                <Truck className="h-8 w-8 text-tangerine" />
              </div>
              <h3 className="font-heading text-2xl font-bold mb-3">Seguimiento</h3>
              <p className="text-gray-600">
                Rastrea tu pedido en tiempo real y sabe exactamente cuándo llega.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-charcoal text-white py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-heading text-4xl sm:text-5xl font-bold mb-6 tracking-tight">
            ¿Listo para ordenar?
          </h2>
          <p className="text-xl text-white/80 mb-10">
            Crea tu cuenta gratis y recibe tu primer pedido en minutos.
          </p>
          <Button
            onClick={() => navigate('/register?role=client')}
            className="bg-tangerine hover:bg-tangerine/90 text-white h-14 px-10 text-lg rounded-xl font-semibold shadow-lg"
            data-testid="cta-register-btn"
          >
            Comenzar Ahora
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;