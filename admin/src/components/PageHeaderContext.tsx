"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type PageHeader = { title: string; subtitle: string };

type PageHeaderContextValue = {
  header: PageHeader;
  setHeader: (header: PageHeader) => void;
};

const PageHeaderContext = createContext<PageHeaderContextValue | null>(null);

export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [header, setHeader] = useState<PageHeader>({
    title: "",
    subtitle: "",
  });

  const value = useMemo(() => ({ header, setHeader }), [header]);

  return (
    <PageHeaderContext.Provider value={value}>
      {children}
    </PageHeaderContext.Provider>
  );
}

function usePageHeaderContext() {
  const ctx = useContext(PageHeaderContext);
  if (!ctx) {
    throw new Error(
      "usePageHeaderContext must be used within a PageHeaderProvider",
    );
  }
  return ctx;
}

export function usePageHeader(title: string, subtitle: string) {
  const { setHeader } = usePageHeaderContext();

  useEffect(() => {
    setHeader({ title, subtitle });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, subtitle]);
}

export function usePageHeaderValue() {
  return usePageHeaderContext().header;
}
