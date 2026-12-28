import { spawnSync } from 'node:child_process';

// Resolve the category once per deployment, never on a reader's page load.
if (process.env.VERCEL && !process.env.HUGO_GISCUS_CATEGORY_ID) {
  try {
    const response = await fetch('https://giscus.app/api/discussions/categories?repo=springhack/springhack', {
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const { categories } = await response.json();
    const category = categories.find(item => item.name === 'Announcements');
    if (!category?.id) throw new Error('Announcements category missing');
    process.env.HUGO_GISCUS_CATEGORY_ID = category.id;
  } catch (error) {
    console.warn('Using Discussions link instead of Giscus:', error.message);
  }
}
const result = spawnSync('hugo', ['--gc', '--minify', '--cleanDestinationDir'], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
const search = spawnSync('pagefind', ['--site', 'public', '--glob', '????/??/??/*/index.html'], { stdio: 'inherit' });
if (search.error) throw search.error;
process.exitCode = search.status ?? 1;
