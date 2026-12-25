import { QueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { createMemoryRouter, RouterProvider, type RouteObject } from "react-router";

/**
 * A whole app at `path`, as a screen's story shows it: the app's routes in a memory router, inside what `wrap` puts
 * around them (the app's providers on fixture data) with a query client that neither retries nor refetches.
 */
export function ScreenStage({
  path,
  routes,
  wrap,
}: {
  readonly path: string;
  readonly routes: RouteObject[];
  readonly wrap: (children: ReactNode, queryClient: QueryClient) => ReactNode;
}) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } }),
  );
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [path] }));
  return wrap(<RouterProvider router={router} />, queryClient);
}
