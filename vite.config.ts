import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { renderStaticHomepageTestimonialsHtml } from './api/_lib/testimonials';

function injectHomepageTestimonialsPlugin() {
  return {
    name: 'inject-homepage-testimonials',
    transformIndexHtml(html: string) {
      return html.replace(
        '<!-- AGENT_TESTIMONIALS_WALL -->',
        renderStaticHomepageTestimonialsHtml()
      );
    },
  };
}

export default defineConfig(({ mode }) => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), tailwindcss(), injectHomepageTestimonialsPlugin()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
