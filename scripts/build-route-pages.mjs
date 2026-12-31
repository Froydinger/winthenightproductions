import { mkdir, readFile, writeFile } from 'node:fs/promises';

const base = 'https://winthenight.org';
const shell = await readFile('dist/index.html', 'utf8');
const routes = {
  podcast: { title: "Listen to Win The Night™ Podcast | Spotify, Apple Podcasts & YouTube Music", description: "Listen to Win The Night™ Podcast on Spotify, Apple Podcasts, YouTube Music or directly from the public audio feed. Real conversations about mental health, recovery and human connection." },
  guest: {
    title: 'Be a Podcast Guest | Win The Night',
    description: 'Share lived experience or mental health work on an independent Chicago-area podcast. Book a free discovery call with Josh Lopez to see if there’s a fit.',
  },
  contact: {
    title: 'Contact and Sponsorship | Win The Night',
    description: 'Contact or sponsor Win The Night. To be a guest, use the separate discovery call calendar to book a free chat with Josh.',
  },
};

function escape(value) {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

await mkdir('dist/_route', { recursive: true });
for (const [name, route] of Object.entries(routes)) {
  const url = `${base}/${name}`;
  const tags = {
    description: route.description,
    'og:title': route.title,
    'og:description': route.description,
    'og:url': url,
    'twitter:title': route.title,
    'twitter:description': route.description,
  };
  let html = shell.replace(/<title>[^<]*<\/title>/, `<title>${escape(route.title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]+/, `$1${url}`)
    .replace(/(<meta (?:name|property)="([^"]+)" content=")[^"]+/g, (match, prefix, key) => Object.hasOwn(tags, key) ? prefix + escape(tags[key]) : match)
    .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (match, data) => {
      const item = JSON.parse(data);
      if (item['@type'] === 'FAQPage') return '';
      if (item['@type'] !== 'WebPage') return match;
      return `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org', '@type': name === 'contact' ? 'ContactPage' : 'WebPage',
        name: route.title, description: route.description, url, inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: 'Win The Night', url: base + '/' },
      })}</script>`;
    });
  if (name === "podcast") {
    html = html.replace("</main>", '<section><h2>Listen to Win The Night™ Podcast</h2><p>Find the official show on <a href="https://open.spotify.com/show/7rmmcxyrxvn6NNScTm8z0w">Spotify</a>, <a href="https://podcasts.apple.com/us/podcast/win-the-night-podcast/id6854483293">Apple Podcasts</a>, <a href="https://music.youtube.com/playlist?list=PL4DJfmhGyz_7MiglVq4jbJYhftobxRuFf">YouTube Music</a>, or follow the <a href="https://www.spreaker.com/show/7775527/episodes/feed">Spreaker audio RSS feed</a>. <a href="https://winthenight.blog">Support &amp; watch ad-free on Substack</a>.</p></section></main>');
  }
  if (!html.includes(`rel="canonical" href="${url}"`)) throw new Error(`Route metadata failed to render ${name}`);
  await writeFile(`dist/_route/${name}.html`, html);
}
