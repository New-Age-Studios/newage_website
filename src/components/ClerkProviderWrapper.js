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
    colorBackground: "#151517",
    colorForeground: "#f5f5f7",
    colorMuted: "#111113",
    colorMutedForeground: "#9a9aa3",
    colorNeutral: "#ffffff",
    colorInput: "#1e1e22",
    colorInputForeground: "#ffffff",
    colorBorder: "rgba(255,255,255,0.11)",
    colorRing: "rgba(249,115,22,0.45)",
    colorModalBackdrop: "#000000",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: {
      width: "100%",
    },
    cardBox: {
      width: "100%",
      boxShadow: "0 24px 64px rgba(0,0,0,0.65)",
      border: "1px solid rgba(255,255,255,0.09)",
      borderRadius: "1rem",
      backgroundColor: "#111113",
    },
    card: {
      backgroundColor: "#151517",
      border: "none",
      boxShadow: "none",
      padding: "2rem",
    },
    headerTitle: {
      color: "#ffffff",
      fontFamily: "'Barlow', sans-serif",
      fontWeight: 800,
      fontSize: "1.35rem",
      letterSpacing: "-0.015em",
    },
    headerSubtitle: {
      color: "#9a9aa3",
      fontSize: "0.875rem",
    },
    socialButtonsBlockButton: {
      backgroundColor: "#202024",
      border: "1px solid rgba(255,255,255,0.13)",
      color: "#ffffff",
      minHeight: "44px",
      transition: "all 150ms ease",
    },
    socialButtonsBlockButtonText: {
      color: "#ffffff",
      fontWeight: 600,
      fontSize: "0.875rem",
    },
    socialButtonsProviderIcon__github: {
      filter: "invert(1)",
    },
    dividerLine: {
      backgroundColor: "rgba(255,255,255,0.1)",
    },
    dividerText: {
      color: "#8e8e98",
    },
    formFieldLabel: {
      color: "#e4e4e7",
      fontWeight: 600,
    },
    formFieldInput: {
      backgroundColor: "#1e1e22",
      border: "1px solid rgba(255,255,255,0.12)",
      color: "#ffffff",
      minHeight: "42px",
    },
    formButtonPrimary: {
      backgroundColor: "#f97316",
      color: "#ffffff",
      fontWeight: 700,
      minHeight: "44px",
      boxShadow: "0 8px 20px rgba(249,115,22,0.28)",
    },
    footer: {
      background: "#111113",
      borderTop: "1px solid rgba(255,255,255,0.06)",
    },
    footerActionText: {
      color: "#9a9aa3",
    },
    footerActionLink: {
      color: "#f97316",
      fontWeight: 600,
    },
    userButtonPopoverCard: {
      backgroundColor: "#151517",
      border: "1px solid rgba(255,255,255,0.1)",
    },
    userButtonPopoverActionButtonText: {
      color: "#f5f5f7",
    },
    userPreviewMainIdentifier: {
      color: "#ffffff",
    },
    userPreviewSecondaryIdentifier: {
      color: "#9a9aa3",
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
