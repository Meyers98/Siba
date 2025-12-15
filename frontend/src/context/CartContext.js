import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [business, setBusiness] = useState(null);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    const savedBusiness = localStorage.getItem('cartBusiness');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
    if (savedBusiness) {
      setBusiness(JSON.parse(savedBusiness));
    }
  }, []);

  const addToCart = (product, quantity = 1, newBusiness) => {
    if (business && newBusiness && business.id !== newBusiness.id) {
      const confirm = window.confirm(
        `Ya tienes productos de ${business.name} en tu carrito. ¿Deseas vaciar el carrito y agregar productos de ${newBusiness.name}?`
      );
      if (!confirm) return false;
      clearCart();
    }

    if (newBusiness && !business) {
      setBusiness(newBusiness);
      localStorage.setItem('cartBusiness', JSON.stringify(newBusiness));
    }

    const existingItem = cart.find(item => item.product_id === product.id);
    let newCart;

    if (existingItem) {
      newCart = cart.map(item =>
        item.product_id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newCart = [
        ...cart,
        {
          product_id: product.id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          image_url: product.image_url
        }
      ];
    }

    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    return true;
  };

  const removeFromCart = (productId) => {
    const newCart = cart.filter(item => item.product_id !== productId);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));

    if (newCart.length === 0) {
      clearCart();
    }
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const newCart = cart.map(item =>
      item.product_id === productId ? { ...item, quantity } : item
    );
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const clearCart = () => {
    setCart([]);
    setBusiness(null);
    localStorage.removeItem('cart');
    localStorage.removeItem('cartBusiness');
  };

  const getTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        business,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotal,
        getItemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};