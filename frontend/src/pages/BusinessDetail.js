import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ArrowLeft, Plus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

const BusinessDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, getItemCount } = useCart();
  const [business, setBusiness] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBusinessAndProducts();
  }, [id]);

  const fetchBusinessAndProducts = async () => {
    try {
      const [businessRes, productsRes] = await Promise.all([
        api.get(`/businesses/${id}`),
        api.get(`/products?business_id=${id}`)
      ]);
      setBusiness(businessRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    const success = addToCart(product, 1, business);
    if (success) {
      toast.success(`${product.name} agregado al carrito`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="ghost"
            data-testid="back-button"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Volver
          </Button>
          <Button
            onClick={() => navigate('/cart')}
            className="relative bg-tangerine hover:bg-tangerine/90"
            data-testid="cart-button"
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            Carrito
            {getItemCount() > 0 && (
              <span className="ml-2 bg-white text-tangerine rounded-full h-6 w-6 flex items-center justify-center text-sm font-bold">
                {getItemCount()}
              </span>
            )}
          </Button>
        </div>
      </header>

      {/* Business Info */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="h-64 rounded-2xl overflow-hidden mb-6">
            <img
              src={business.image_url}
              alt={business.name}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="font-heading text-4xl font-bold mb-2">{business.name}</h1>
          <p className="text-gray-600 mb-4">{business.description}</p>
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <span>⭐ {business.rating}</span>
            <span>{business.delivery_time}</span>
            <span className="font-semibold text-tangerine">
              Domicilio: ${business.delivery_fee.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Products */}
        <div>
          <h2 className="font-heading text-2xl font-bold mb-6">Productos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden hover-lift"
                data-testid={`product-card-${product.id}`}
              >
                <div className="h-48 overflow-hidden">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-heading font-bold mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg text-tangerine">
                      ${product.price.toFixed(2)}
                    </span>
                    <Button
                      onClick={() => handleAddToCart(product)}
                      className="bg-tangerine hover:bg-tangerine/90"
                      size="sm"
                      data-testid={`add-to-cart-${product.id}`}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Agregar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessDetail;