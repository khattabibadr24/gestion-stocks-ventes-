import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (token) {
      verifyToken();
    } else {
      setLoading(false);
    }
  }, [token]);

  const verifyToken = async () => {
    try {
      const currentToken = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/auth/verify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.valid) {
          setUser(data.user);
        } else {
          logout();
        }
      } else {
        logout();
      }
    } catch (error) {
      console.error('Erreur lors de la vérification du token:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      return { success: false, message: 'Erreur de connexion au serveur' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  const apiCall = async (endpoint, options = {}) => {
    // Lire le token depuis localStorage pour être sûr d'avoir la dernière version
    const currentToken = localStorage.getItem('token');
    
    console.log('API Call Debug:', {
      endpoint,
      tokenExists: !!currentToken,
      tokenLength: currentToken?.length,
      userEmail: user?.email
    });
    
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(currentToken && { 'Authorization': `Bearer ${currentToken}` }),
        ...options.headers
      },
      ...options
    };

    // Log des headers pour debug
    console.log('Request headers:', config.headers);

    try {
      const response = await fetch(url, config);
      
      // Gérer les erreurs 401 et 403
      if (response.status === 401) {
        console.log('401 Unauthorized received for endpoint:', endpoint);
        
        // Ne déconnecter automatiquement que sur certaines routes critiques
        const criticalRoutes = ['/auth/verify', '/auth/me'];
        const isCriticalRoute = criticalRoutes.some(route => endpoint.includes(route));
        
        if (isCriticalRoute) {
          console.log('Critical route failed, logging out');
          logout();
          throw new Error('Session expirée');
        } else {
          console.log('Non-critical route failed, not logging out automatically');
        }
      }

      // Gérer les erreurs 403 (permissions insuffisantes)
      if (response.status === 403) {
        console.log('403 Forbidden - Permissions insuffisantes pour:', endpoint);
        // Ne pas déconnecter, juste logger l'erreur
        const data = await response.json();
        console.log('Message d\'erreur:', data.error);
      }

      return response;
    } catch (error) {
      // Si c'est notre erreur de session expirée, la relancer
      if (error.message === 'Session expirée') {
        throw error;
      }
      
      // Pour les autres erreurs, ne pas déconnecter automatiquement
      console.error('Erreur API:', error);
      throw error;
    }
  };

  // Helpers de permissions
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isCommercial = user?.role === 'commercial';
  
  // Helper pour savoir si l'utilisateur peut modifier les clients
  const canModifyClients = isAdmin || isManager;
  
  // Helper pour savoir si l'utilisateur peut modifier les produits
  const canModifyProducts = isAdmin || isManager;
  
  // Helper pour savoir si l'utilisateur peut gérer les utilisateurs
  const canManageUsers = isAdmin;

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    apiCall,
    isAuthenticated: !!user,
    // Rôles
    isAdmin,
    isManager,
    isCommercial,
    // Permissions spécifiques
    canModifyClients,
    canModifyProducts,
    canManageUsers
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};