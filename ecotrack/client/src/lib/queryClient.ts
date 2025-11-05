import { QueryClient, QueryFunction } from "@tanstack/react-query";

// Read the response body once and return it as JSON
async function parseResponse(res: Response): Promise<any> {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch (err) {
    console.error("Failed to parse JSON response:", err, text);
    return {};
  }
}

// Throw an error if response is not ok, using the parsed body
async function throwIfResNotOk(res: Response, body: any) {
  if (!res.ok) {
    const message = body?.message || res.statusText || "Unknown error";
    throw new Error(`${res.status}: ${message}`);
  }
}

// Improved apiRequest that reads body only once
export async function apiRequest(
  method: string,
  url: string,
  data?: unknown,
): Promise<any> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  const body = await parseResponse(res);
  await throwIfResNotOk(res, body);

  return body;
}

type UnauthorizedBehavior = "returnNull" | "throw";

export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    const body = await parseResponse(res);

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res, body);

    return body;
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
