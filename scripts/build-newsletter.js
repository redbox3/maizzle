const fs = require('fs').promises;
const path = require('path');
const { promisify } = require('util');
const { exec } = require('child_process');
const Parser = require('rss-parser');

const parser = new Parser();
const DEFAULT_FEED = 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml';

async function main() {
  const feedUrl = process.env.RSS_URL || DEFAULT_FEED;
  const maxItems = Number(process.env.MAX_ITEMS || 5);

  console.log(`Fetching RSS feed from ${feedUrl}`);
  const feed = await parser.parseURL(feedUrl);

  const items = (feed.items || []).slice(0, maxItems).map((item) => ({
    title: item.title || 'Untitled',
    link: item.link || '#',
    pubDate: item.pubDate
      ? new Date(item.pubDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '',
    summary: item.contentSnippet
      ? item.contentSnippet.replace(/\s+/g, ' ').trim()
      : (item.content || item.summary || '').replace(/\s+/g, ' ').trim(),
  }));

  const data = {
    title: feed.title || 'RSS Newsletter',
    description: feed.description || feed.link || 'Generated from RSS feed data.',
    lastUpdated: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    items,
  };

  const dataPath = path.join(__dirname, '../src/_data/newsletter.json');
  await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Saved newsletter data to ${dataPath}`);

  const execPromise = promisify(exec);
  console.log('Building email HTML with Maizzle...');

  const { stdout, stderr } = await execPromise('npx maizzle build production --config ./maizzle.config.js', {
    cwd: path.join(__dirname, '..'),
  });

  if (stdout) process.stdout.write(stdout);
  if (stderr) process.stderr.write(stderr);
  console.log('Build complete. The generated HTML is available at dist/newsletter.html');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
