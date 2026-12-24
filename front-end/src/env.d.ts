/// <reference types="vite/client" />

// Types for the custom variables in .env files (import.meta.env.VITE_*)
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
