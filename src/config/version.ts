// Safe version constants that work identically in Vite dev middleware and production builds
// without relying on compile-time bare globals or bundling package.json into the client.
export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.2.1';

export const BUILD_DATE: string =
  typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '2026-12-25';
