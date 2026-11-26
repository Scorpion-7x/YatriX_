import { createContext, useContext, useEffect, useState } from "react";

// Logged-in user + login token, kept in localStorage so a refresh stays logged in.
// Stored shape: { user_id, name, email, token }
const AuthContext = createContext(null);
const STORAGE_KEY = "yatrix_user";

function loadUser() {
  try {
    const u = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return u?.token ? u : null; // sessions from before tokens existed must log in again
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(loadUser);

  const save = (u) => {
    setUserState(u);
    try {
      if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable – keep in memory only */
    }
  };

  // After login/register: user object + token from the backend
  const login = (userData, token) => save({ ...userData, token });
  // After a profile update: keep the existing token
  const updateUser = (changes) => save({ ...user, ...changes });
  const logout = () => save(null);

  // api.js fires this when the backend rejects the token
  useEffect(() => {
    const onExpired = () => save(null);
    window.addEventListener("yatrix:logout", onExpired);
    return () => window.removeEventListener("yatrix:logout", onExpired);
  }, []);

  return <AuthContext.Provider value={{ user, login, updateUser, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
