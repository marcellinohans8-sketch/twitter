import { createContext, useEffect, useState } from "react";
import { getItemAsync } from "expo-secure-store";

export const AuthContext = createContext();

export default function AuthContextProvider({ children }) {
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      const token = await getItemAsync("token");

      if (token) {
        console.log("ada token:", token);
        setIsSignedIn(true);
      }
    };

    checkToken();
  }, []);

  return (
    <AuthContext.Provider value={{ isSignedIn, setIsSignedIn }}>
      {children}
    </AuthContext.Provider>
  );
}
