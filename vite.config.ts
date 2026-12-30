import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { renderStaticHomepageTestimonialsHtml } from './api/_lib/testimonials';
import {
  getAbsoluteFounderPhotoUrl,
  getFounderSameAsUrls,
  renderStaticHomepageFounderHtml,
} from './api/_lib/founderProfile';

function injectHomepageProofPlugin() {
  return {
    name: 'inject-homepage-proof',
    transformIndexHtml(html: string) {
      let out = html
        .replace('<!-- AGENT_TESTIMONIALS_WALL -->', renderStaticHomepageTestimonialsHtml())
        .replace('<!-- FOUNDER_BLOCK -->', renderStaticHomepageFounderHtml());

      const founderImage = getAbsoluteFounderPhotoUrl('https://ourdigitaldwelling.com');
      const founderSameAs = getFounderSameAsUrls();
      if (founderImage || founderSameAs.length > 0) {
        const extraFields: string[] = [];
        if (founderImage) extraFields.push(`      "image": ${JSON.stringify(founderImage)}`);
        if (founderSameAs.length > 0) {
          extraFields.push(`      "sameAs": ${JSON.stringify(founderSameAs)}`);
        }
        out = out.replace(
          '      "url": "https://ourdigitaldwelling.com/author/dennis-m-carbo"\n    },',
          `      "url": "https://ourdigitaldwelling.com/author/dennis-m-carbo",\n${extraFields.join(',\n')}\n    },`
        );
      }
      return out;
    },
  };
}

export default defineConfig(({ mode }) => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), tailwindcss(), injectHomepageProofPlugin()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
