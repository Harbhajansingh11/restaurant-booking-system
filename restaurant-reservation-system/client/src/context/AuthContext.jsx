import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const savedName = localStorage.getItem("userName");
    const savedEmail = localStorage.getItem("userEmail");
    return savedName ? { name: savedName, email: savedEmail || "" } : null;
  });

  const login = (tokenValue, userData) => {
    localStorage.setItem("token", tokenValue);
    if (userData) {
      localStorage.setItem("userName", userData.name || "Foodie");
      localStorage.setItem("userEmail", userData.email || "");
      setUser(userData);
    }
    setToken(tokenValue);
    window.dispatchEvent(new Event("storage"));
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    setToken(null);
    setUser(null);
    window.dispatchEvent(new Event("storage"));
  };

  useEffect(() => {
    const handleStorageChange = () => {
      const currentToken = localStorage.getItem("token");
      const currentName = localStorage.getItem("userName");
      const currentEmail = localStorage.getItem("userEmail");
      setToken(currentToken);
      if (currentName) {
        setUser({ name: currentName, email: currentEmail || "" });
      } else {
        setUser(null);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
