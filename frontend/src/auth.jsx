import { createContext, useContext, useState } from "react";

// The backend has no tokens: login just returns the user object.
// We keep that user in localStorage so a page refresh stays logged in.
const AuthContext = createContext(null);
const STORAGE_KEY = "yatrix_user";

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(loadUser);

  const setUser = (u) => {
    setUserState(u);
    try {
      if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable – keep in memory only */
    }
  };

  const logout = () => setUser(null);

  return <AuthContext.Provider value={{ user, setUser, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
