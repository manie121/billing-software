import React, { createContext, useState, useContext, useEffect } from "react";
import { authService } from "../services";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load from localStorage when app starts
  useEffect(() => {
    const initializeAuth = async () => {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");

      console.log("Initializing auth:", { savedUser, savedToken });

      if (savedUser && savedToken) {
        try {
          // For fallback token, just use the saved user
          if (savedToken === "fallback-token") {
            setUser(JSON.parse(savedUser));
            setLoading(false);
            return;
          }

          // Verify token is still valid by fetching user profile
          const response = await authService.getProfile();
          setUser(response.data.user);
        } catch (error) {
          console.log("Token validation failed:", error);
          // Token invalid, clear storage
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (username, password) => {
    try {
      setLoading(true);

      // Try API login first
      try {
        const response = await authService.login({ username, password });
        if (response.success) {
          const { user: userData, token } = response.data;
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
          localStorage.setItem("token", token);
          return { success: true };
        }
      } catch (apiError) {
        console.log("API login failed, trying fallback credentials");

        // Fallback to hardcoded credentials if API is not available
        const validCredentials = [
          { username: "admin", password: "admin123", role: "admin", name: "Administrator" },
          { username: "user", password: "user123", role: "user", name: "User" }
        ];

        const validUser = validCredentials.find(
          cred => cred.username === username && cred.password === password
        );

        if (validUser) {
          const userData = {
            id: validUser.username,
            username: validUser.username,
            role: validUser.role,
            name: validUser.name
          };
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
          localStorage.setItem("token", "fallback-token");
          return { success: true };
        }
      }

      return {
        success: false,
        message: "Invalid username or password"
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || "Invalid username or password"
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
