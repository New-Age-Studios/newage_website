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

export const CLERK_DARK_APPEARANCE = {
  variables: {
    colorPrimary: "#f97316",
    colorPrimaryForeground: "#ffffff",
    colorBackground: "#1b1b1b",
    colorForeground: "#f5f5f5",
    colorMuted: "#141414",
    colorMutedForeground: "#a1a1aa",
    colorNeutral: "#ffffff",
    colorInput: "#262626",
    colorInputForeground: "#ffffff",
    colorBorder: "rgba(255,255,255,0.12)",
    colorRing: "rgba(249,115,22,0.4)",
    colorModalBackdrop: "#000000",
    borderRadius: "0.75rem",
  },
  elements: {
    card: {
      backgroundColor: "#1b1b1b",
      border: "1px solid rgba(255,255,255,0.1)",
      boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
    },
    headerTitle: {
      color: "#ffffff",
    },
    headerSubtitle: {
      color: "#a1a1aa",
    },
    socialButtonsBlockButton: {
      backgroundColor: "#262626",
      border: "1px solid rgba(255,255,255,0.14)",
      color: "#ffffff",
    },
    socialButtonsBlockButtonText: {
      color: "#ffffff",
      fontWeight: 600,
    },
    socialButtonsProviderIcon__github: {
      filter: "invert(1)",
    },
    dividerLine: {
      backgroundColor: "rgba(255,255,255,0.12)",
    },
    dividerText: {
      color: "#a1a1aa",
    },
    formFieldLabel: {
      color: "#e4e4e7",
    },
    footerActionText: {
      color: "#a1a1aa",
    },
    footerActionLink: {
      color: "#f97316",
    },
  },
};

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
      <ClerkProvider
        publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
        appearance={CLERK_DARK_APPEARANCE}
      >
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
