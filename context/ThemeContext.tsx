"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

type Theme = "dark" | "light";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Night mode is the strict default.
    // Clean up any stale localStorage override so light mode is never permanently stuck.
    try {
      localStorage.removeItem("maya-theme");
      const sessionTheme = sessionStorage.getItem("maya-theme") as Theme | null;
      if (sessionTheme === "light") {
        setThemeState("light");
        document.documentElement.classList.add("light");
        document.documentElement.classList.remove("dark");
        document.documentElement.setAttribute("data-theme", "light");
      } else {
        setThemeState("dark");
        document.documentElement.classList.remove("light");
        document.documentElement.classList.add("dark");
        document.documentElement.setAttribute("data-theme", "dark");
      }
    } catch {
      setThemeState("dark");
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    }

    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const setTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    // Synchronize color, background, and border transitions across all sections during toggle
    root.classList.add("theme-transitioning");
    setThemeState(newTheme);
    try {
      sessionStorage.setItem("maya-theme", newTheme);
    } catch {
      // ignore in incognito or restricted mode
    }
    root.classList.toggle("light", newTheme === "light");
    root.classList.toggle("dark", newTheme === "dark");
    root.setAttribute("data-theme", newTheme);

    transitionTimerRef.current = setTimeout(() => {
      root.classList.remove("theme-transitioning");
      transitionTimerRef.current = null;
    }, 800);
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: "dark" as Theme,
      toggleTheme: () => {},
      setTheme: () => {},
    };
  }
  return context;
}
