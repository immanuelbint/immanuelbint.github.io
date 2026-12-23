// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightBlog from 'starlight-blog';
import legacyRedirects from './legacy-redirects.mjs';
import { cheatsheets, sections } from './src/sections.mjs';

export default defineConfig({
  site: 'https://docs.immanuelbint.com',
  integrations: [
    starlight({
      title: 'immanuelbint/docs',
      description: 'Notes and labs on Linux, infrastructure as code, and DevSecOps.',
      customCss: ['./src/styles/custom.css'],
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/immanuelbint' },
        { icon: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/in/immanuelbint' },
      ],
      editLink: {
        baseUrl: 'https://github.com/immanuelbint/immanuelbint.github.io/edit/main/',
      },
      plugins: [
        starlightBlog({
          authors: {
            immanuel: {
              name: 'Immanuel Bintang',
              url: 'https://immanuelbint.com',
            },
          },
          metrics: { readingTime: true },
        }),
      ],
      // Guide sections live in src/sections.mjs, which the home page also uses.
      sidebar: [
        // Starlight opens the group that holds the current page.
        ...[...sections, cheatsheets].map(({ dir, label }) => ({
          label,
          collapsed: true,
          items: [
            { label: `${label} overview`, link: `/${dir}/` },
            { autogenerate: { directory: dir, collapsed: true } },
          ],
        })),
        {
          label: 'Archive',
          collapsed: true,
          items: [{ autogenerate: { directory: 'archive' } }],
        },
        { slug: 'contact' },
      ],
    }),
    legacyRedirects(),
  ],
});
