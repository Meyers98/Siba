import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const [role, setRole] = useState(searchParams.get('role') || 'client');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register({ ...formData, role });
      toast.success('¡Cuenta creada exitosamente!');
      
      if (role === 'client') {
        navigate('/dashboard');
      } else {
        navigate('/driver/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F8F9FA] to-white px-6 py-12">
      <Card className="w-full max-w-md shadow-xl" data-testid="register-card">
        <CardHeader className="space-y-1">
          <CardTitle className="font-heading text-3xl font-bold tracking-tight">
            Crear Cuenta
          </CardTitle>
          <CardDescription>Completa el formulario para registrarte</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={role} onValueChange={setRole} className="mb-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="client" data-testid="tab-client">Cliente</TabsTrigger>
              <TabsTrigger value="driver" data-testid="tab-driver">Domiciliario</TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre completo</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Juan Pérez"
                value={formData.name}
                onChange={handleChange}
                required
                className="h-12"
                data-testid="input-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="tu@email.com"
                value={formData.email}
                onChange={handleChange}
                required
                className="h-12"
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="300 123 4567"
                value={formData.phone}
                onChange={handleChange}
                required
                className="h-12"
                data-testid="input-phone"
              />
            </div>

            {role === 'client' && (
              <div className="space-y-2">
                <Label htmlFor="address">Dirección</Label>
                <Input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="Calle 123 #45-67"
                  value={formData.address}
                  onChange={handleChange}
                  className="h-12"
                  data-testid="input-address"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                className="h-12"
                data-testid="input-password"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-tangerine hover:bg-tangerine/90 h-12 rounded-xl font-semibold"
              disabled={loading}
              data-testid="btn-register"
            >
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-600">¿Ya tienes cuenta?</span>{' '}
            <button
              onClick={() => navigate(`/login?role=${role}`)}
              className="text-tangerine font-semibold hover:underline"
              data-testid="link-login"
            >
              Inicia sesión
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;