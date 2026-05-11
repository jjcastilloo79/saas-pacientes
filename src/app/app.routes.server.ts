import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Dynamic routes with params — rendered on-demand (SSR) per request
  { path: 'patients/:id',        renderMode: RenderMode.Server },
  { path: 'patients/:id/edit',   renderMode: RenderMode.Server },
  { path: 'appointments/:id',    renderMode: RenderMode.Server },
  { path: 'appointments/:id/edit', renderMode: RenderMode.Server },

  // Auth and dashboard — prerender static shell
  { path: 'auth/login', renderMode: RenderMode.Prerender },
  { path: 'dashboard',  renderMode: RenderMode.Prerender },

  // All other routes — SSR
  { path: '**', renderMode: RenderMode.Server },
];
