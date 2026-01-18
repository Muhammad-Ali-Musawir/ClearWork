import { useState, useEffect } from "react";
import { User } from "../types";

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("clearwork_user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const saveUser = (u: User) => {
    localStorage.setItem("clearwork_user", JSON.stringify(u));
    setUser(u);
  };

  const clearUser = () => {
    localStorage.removeItem("clearwork_user");
    setUser(null);
  };

  return { user, saveUser, clearUser };
};