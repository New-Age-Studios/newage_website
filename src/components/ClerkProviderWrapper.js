"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { ClerkProvider } from "@clerk/react";

export const isClerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith("pk_")
);

const LocalAuthContext = createContext({
  isSignedIn: false,
  user: null,
  signInDemo: () => {},
  signOutDemo: () => {},
  isClerkConfigured: false,
});

export function useAppAuth() {
  return useContext(LocalAuthContext);
}

export default function ClerkProviderWrapper({ children }) {
  const [localUser, setLocalUser] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("na_local_clerk_user");
      if (saved) {
        setLocalUser(JSON.parse(saved));
      }
    } catch (e) {}
  }, []);

  const signInDemo = (customName) => {
    const u = {
      id: "local-admin-user",
      fullName: customName || "New Age Admin",
      firstName: customName || "New Age",
      imageUrl: "/na-studios.svg",
      isAdmin: true,
    };
    setLocalUser(u);
    try {
      localStorage.setItem("na_local_clerk_user", JSON.stringify(u));
    } catch (e) {}
  };

  const signOutDemo = () => {
    setLocalUser(null);
    try {
      localStorage.removeItem("na_local_clerk_user");
    } catch (e) {}
  };

  const ctxValue = {
    isSignedIn: Boolean(localUser),
    user: localUser,
    signInDemo,
    signOutDemo,
    isClerkConfigured,
  };

  if (isClerkConfigured) {
    return (
      <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
        <LocalAuthContext.Provider value={ctxValue}>
          {children}
        </LocalAuthContext.Provider>
      </ClerkProvider>
    );
  }

  return (
    <LocalAuthContext.Provider value={ctxValue}>
      {children}
    </LocalAuthContext.Provider>
  );
}
