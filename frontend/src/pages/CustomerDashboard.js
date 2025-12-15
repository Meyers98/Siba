import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ShoppingCart, LogOut, MapPin } from 'lucide-react';
import { toast } from 'sonner';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { getItemCount } = useCart();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      const response = await api.get('/businesses');
      setBusinesses(response.data);
    } catch (error) {
      toast.error('Error al cargar negocios');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="font-heading text-2xl font-bold text-charcoal" data-testid="header-title">
            Hola, {user?.name}
          </h1>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate('/cart')}
              variant="outline"
              className="relative"
              data-testid="cart-button"
            >
              <ShoppingCart className="h-5 w-5" />
              {getItemCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-tangerine text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getItemCount()}
                </span>
              )}
            </Button>
            <Button
              onClick={() => {
                logout();
                navigate('/');
              }}
              variant="ghost"
              data-testid="logout-button"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="font-heading text-3xl font-bold mb-2">
            ¿Qué deseas ordenar hoy?
          </h2>
          <p className="text-gray-600">Explora nuestros negocios disponibles</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Cargando negocios...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((business) => (
              <Card
                key={business.id}
                className="hover-lift cursor-pointer overflow-hidden"
                onClick={() => navigate(`/business/${business.id}`)}
                data-testid={`business-card-${business.id}`}
              >
                <div className="h-48 overflow-hidden">
                  <img
                    src={business.image_url}
                    alt={business.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-heading text-xl font-bold mb-1">
                    {business.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {business.description}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">⭐ {business.rating}</span>
                    <span className="text-gray-600">{business.delivery_time}</span>
                    <span className="font-semibold text-tangerine">
                      ${business.delivery_fee.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default CustomerDashboard;