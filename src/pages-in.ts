import { getCollection } from 'astro:content';

/** Visible pages in one folder of src/content/docs/, in sidebar order. */
export async function pagesIn(dir: string) {
  const docs = await getCollection('docs', ({ data }) => import.meta.env.DEV || !data.draft);
  return docs
    .filter((page) => page.id.startsWith(`${dir}/`) && !page.data.sidebar.hidden)
    .map((page) => ({
      href: `/${page.id}/`,
      label: page.data.sidebar.label ?? page.data.title,
      description: page.data.description,
      order: page.data.sidebar.order ?? Number.MAX_VALUE,
    }))
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
}
