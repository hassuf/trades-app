"use client";

import { useEffect, useState, type ReactNode } from "react";

type Props = {
  params?: Record<string, string>;
  searchParams?: Record<string, string | string[] | undefined>;
};
type View = (props: { params: Promise<any>; searchParams: Promise<any> }) => Promise<ReactNode>; // eslint-disable-line @typescript-eslint/no-explicit-any

// Demo mode: data lives in the browser, so pages that used to be built on the
// server are built here instead. `render` is the page's original async component.
export default function DemoRender({ render, params = {}, searchParams = {} }: Props & { render: View }) {
  const key = JSON.stringify([params, searchParams]);
  const [state, setState] = useState<{ key: string; node?: ReactNode; error?: unknown } | null>(null);

  useEffect(() => {
    let live = true;
    render({ params: Promise.resolve(params), searchParams: Promise.resolve(searchParams) })
      .then((node) => live && setState({ key, node }))
      .catch((error) => live && setState({ key, error }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Let Next.js handle notFound() and real errors the usual way.
  if (state?.error) throw state.error;
  if (!state || state.key !== key) return <main className="min-h-screen" aria-busy="true" />;
  return <>{state.node}</>;
}
