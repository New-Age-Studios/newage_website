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
    colorBackground: "#191919",
    colorForeground: "#f2f2f2",
    colorMuted: "#141414",
    colorMutedForeground: "#9e9e9e",
    colorNeutral: "#ffffff",
    colorInput: "#212121",
    colorInputForeground: "#f2f2f2",
    colorBorder: "rgba(255,255,255,0.09)",
    colorRing: "rgba(249,115,22,0.45)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    modalBackdrop: {
      backgroundColor: "rgba(12, 12, 12, 0.62)",
      backdropFilter: "blur(12px) saturate(120%)",
      WebkitBackdropFilter: "blur(12px) saturate(120%)",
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
      border: "1px solid rgba(255,255,255,0.09)",
      borderRadius: "1rem",
      backgroundColor: "#141414",
    },
    card: {
      backgroundColor: "#191919",
      border: "none",
      boxShadow: "none",
      padding: "2rem",
    },
    navbar: {
      backgroundColor: "#141414",
      borderRight: "1px solid rgba(255,255,255,0.07)",
    },
    pageScrollBox: {
      backgroundColor: "#191919",
    },
    headerTitle: {
      color: "#f2f2f2",
      fontFamily: "'Barlow', sans-serif",
      fontWeight: 800,
      fontSize: "1.45rem",
      letterSpacing: "-0.02em",
    },
    headerSubtitle: {
      color: "#9e9e9e",
      fontSize: "0.875rem",
    },
    socialButtonsIconButton: {
      backgroundColor: "#222222",
      border: "1px solid rgba(255,255,255,0.12)",
      minHeight: "46px",
      borderRadius: "0.75rem",
      transition: "all 150ms ease",
    },
    socialButtonsBlockButton: {
      backgroundColor: "#222222",
      border: "1px solid rgba(255,255,255,0.12)",
      color: "#f2f2f2",
      minHeight: "46px",
      borderRadius: "0.75rem",
      transition: "all 150ms ease",
    },
    socialButtonsBlockButtonText: {
      color: "#f2f2f2",
      fontWeight: 600,
      fontSize: "0.875rem",
    },
    socialButtonsProviderIcon__github: {
      filter: "brightness(0) invert(1)",
    },
    dividerLine: {
      backgroundColor: "rgba(255,255,255,0.08)",
    },
    dividerText: {
      color: "#8a8a8a",
      fontSize: "0.75rem",
      textTransform: "uppercase",
      letterSpacing: "0.08em",
    },
    formFieldLabel: {
      color: "#e5e5e5",
      fontWeight: 600,
      fontSize: "0.8125rem",
    },
    formFieldInput: {
      backgroundColor: "#212121",
      border: "1px solid rgba(255,255,255,0.11)",
      color: "#f2f2f2",
      minHeight: "44px",
      borderRadius: "0.75rem",
    },
    formButtonPrimary: {
      backgroundColor: "#f97316",
      color: "#ffffff",
      fontWeight: 700,
      minHeight: "44px",
      borderRadius: "0.75rem",
      boxShadow: "0 10px 24px rgba(249,115,22,0.28)",
    },
    footer: {
      background: "#141414",
      borderTop: "1px solid rgba(255,255,255,0.07)",
    },
    footerActionText: {
      color: "#9e9e9e",
    },
    footerActionLink: {
      color: "#f97316",
      fontWeight: 600,
    },
    userButtonPopoverCard: {
      backgroundColor: "#191919",
      border: "1px solid rgba(255,255,255,0.09)",
    },
    userButtonPopoverActionButtonText: {
      color: "#f2f2f2",
    },
    userPreviewMainIdentifier: {
      color: "#f2f2f2",
    },
    userPreviewSecondaryIdentifier: {
      color: "#9e9e9e",
    },
    impersonationFab: {
      display: "none",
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
