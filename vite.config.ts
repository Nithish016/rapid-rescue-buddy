import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

const API_ROUTE_MAP: Record<string, string> = {
  "/api/health": "/api/health.ts",
  "/api/auth/login": "/api/auth/login.ts",
  "/api/auth/register": "/api/auth/register.ts",
  "/api/auth/me": "/api/auth/me.ts",
  "/api/requests": "/api/requests/index.ts",
  "/api/support": "/api/support/index.ts",
};

function localApiDevPlugin(): Plugin {
  return {
    name: "rapid-rescue-local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split("?")[0]?.replace(/\/+$/, "") || "";
        const handlerModulePath = API_ROUTE_MAP[pathname];
        if (!handlerModulePath) {
          return next();
        }

        try {
          const mod = await server.ssrLoadModule(handlerModulePath);
          if (typeof mod.default === "function") {
            await mod.default(req, res);
            return;
          }
          next();
        } catch (err) {
          console.error("[local-api] Error handling", pathname, err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error: "Internal API error" }));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && localApiDevPlugin(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
