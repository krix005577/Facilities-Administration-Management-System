import { useCallback, useEffect, useState } from "react";
import api from "../../lib/api.js";

const TOKEN_KEY = "ismers_token";
const USER_KEY = "ismers_user";

export function useAuth() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      return;
    }

    async function loadCurrentUser() {
      try {
        const response = await api.get("/me");

        const currentUser = response.data.user;

        localStorage.setItem(
          USER_KEY,
          JSON.stringify(currentUser)
        );

        setUser(currentUser);
      } catch (error) {
        console.error("Failed to load current user:", error);

        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      }
    }

    loadCurrentUser();
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);

    try {
      const response = await api.post("/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      setUser(user);

      return user;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem(TOKEN_KEY)) {
        await api.post("/logout");
      }
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setUser(null);
    }
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
  };
}