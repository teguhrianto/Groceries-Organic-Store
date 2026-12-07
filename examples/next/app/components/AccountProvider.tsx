"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addOrder,
  deleteDemoData,
  loadAccountState,
  login as loginStore,
  logout as logoutStore,
  register as registerStore,
  updateProfile as updateProfileStore,
  type AccountProfile,
  type AccountState,
  type AuthResult,
  type RegisterInput,
  type StoredOrder,
} from "../../lib/account";
import type { Order } from "@freshcery/core";

interface AccountContextValue {
  status: AccountState["status"];
  user: AccountProfile | null;
  orders: StoredOrder[];
  login: (email: string, password: string) => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  logout: () => void;
  updateProfile: (patch: Partial<AccountProfile>) => AccountProfile | null;
  recordOrder: (order: Order) => void;
  resetDemoData: () => void;
  refresh: () => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AccountState>({
    status: "loading",
    user: null,
    orders: [],
  });

  const refresh = useCallback(() => {
    setState(loadAccountState());
  }, []);

  useEffect(() => {
    refresh();
    const onStorage = () => refresh();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const result = loginStore(email, password);
      if (result.ok) refresh();
      return result;
    },
    [refresh],
  );

  const register = useCallback(
    (input: RegisterInput): AuthResult => {
      const result = registerStore(input);
      if (result.ok) refresh();
      return result;
    },
    [refresh],
  );

  const logout = useCallback(() => {
    logoutStore();
    setState({ status: "guest", user: null, orders: [] });
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<AccountProfile>) => {
      const next = updateProfileStore(patch);
      refresh();
      return next;
    },
    [refresh],
  );

  const recordOrder = useCallback(
    (order: Order) => {
      addOrder(order);
      refresh();
    },
    [refresh],
  );

  const resetDemoData = useCallback(() => {
    deleteDemoData();
    setState({ status: "guest", user: null, orders: [] });
  }, []);

  const value = useMemo<AccountContextValue>(
    () => ({
      status: state.status,
      user: state.user,
      orders: state.orders,
      login,
      register,
      logout,
      updateProfile,
      recordOrder,
      resetDemoData,
      refresh,
    }),
    [state, login, register, logout, updateProfile, recordOrder, resetDemoData, refresh],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount must be used inside <AccountProvider>.");
  return value;
}
