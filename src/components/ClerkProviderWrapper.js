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
    colorBackground: "#161619",
    colorForeground: "#f5f5f7",
    colorMuted: "#111114",
    colorMutedForeground: "#a1a1aa",
    colorNeutral: "#ffffff",
    colorInput: "#202025",
    colorInputForeground: "#ffffff",
    colorBorder: "rgba(255,255,255,0.12)",
    colorRing: "rgba(249,115,22,0.45)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    modalBackdrop: {
      backgroundColor: "rgba(10, 10, 14, 0.56)",
      backdropFilter: "blur(12px) saturate(130%)",
      WebkitBackdropFilter: "blur(12px) saturate(130%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
    },
    modalContent: {
      margin: "auto",
      width: "auto",
      maxWidth: "calc(100vw - 32px)",
    },
    modalCloseButton: {
      color: "rgba(255,255,255,0.65)",
    },
    cardBox: {
      boxShadow: "0 28px 80px rgba(0,0,0,0.7)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "1.125rem",
      backgroundColor: "#111114",
    },
    card: {
      backgroundColor: "#161619",
      border: "none",
      boxShadow: "none",
      padding: "2rem",
    },
    navbar: {
      backgroundColor: "#111114",
      borderRight: "1px solid rgba(255,255,255,0.08)",
    },
    pageScrollBox: {
      backgroundColor: "#161619",
    },
    headerTitle: {
      color: "#ffffff",
      fontFamily: "'Barlow', sans-serif",
      fontWeight: 800,
      fontSize: "1.45rem",
      letterSpacing: "-0.02em",
    },
    headerSubtitle: {
      color: "#a1a1aa",
      fontSize: "0.875rem",
    },
    socialButtonsIconButton: {
      backgroundColor: "#222227",
      border: "1px solid rgba(255,255,255,0.14)",
      minHeight: "46px",
      borderRadius: "0.75rem",
      transition: "all 150ms ease",
    },
    socialButtonsBlockButton: {
      backgroundColor: "#222227",
      border: "1px solid rgba(255,255,255,0.14)",
      color: "#ffffff",
      minHeight: "46px",
      borderRadius: "0.75rem",
      transition: "all 150ms ease",
    },
    socialButtonsBlockButtonText: {
      color: "#ffffff",
      fontWeight: 600,
      fontSize: "0.875rem",
    },
    socialButtonsProviderIcon__github: {
      filter: "brightness(0) invert(1)",
    },
    dividerLine: {
      backgroundColor: "rgba(255,255,255,0.1)",
    },
    dividerText: {
      color: "#8e8e98",
      fontSize: "0.75rem",
      textTransform: "uppercase",
      letterSpacing: "0.08em",
    },
    formFieldLabel: {
      color: "#e4e4e7",
      fontWeight: 600,
      fontSize: "0.8125rem",
    },
    formFieldInput: {
      backgroundColor: "#202025",
      border: "1px solid rgba(255,255,255,0.13)",
      color: "#ffffff",
      minHeight: "44px",
      borderRadius: "0.75rem",
    },
    formButtonPrimary: {
      backgroundColor: "#f97316",
      color: "#ffffff",
      fontWeight: 700,
      minHeight: "44px",
      borderRadius: "0.75rem",
      boxShadow: "0 10px 24px rgba(249,115,22,0.3)",
    },
    footer: {
      background: "#111114",
      borderTop: "1px solid rgba(255,255,255,0.07)",
    },
    footerActionText: {
      color: "#9a9aa3",
    },
    footerActionLink: {
      color: "#f97316",
      fontWeight: 600,
    },
    userButtonPopoverCard: {
      backgroundColor: "#161619",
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
