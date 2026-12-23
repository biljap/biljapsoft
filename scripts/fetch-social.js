const fs = require('fs');
const path = require('path');

// Utilisation de vos variables secrètes exactes
const IG_USER_ID = process.env.IG_USER_ID;
const IG_TOKEN = process.env.IG_ACCESS_ID;

const STORIES_DIR = path.join(__dirname, '../public/stories');
const STORIES_JSON = path.join(__dirname, '../public/stories.json');

const FEED_DIR = path.join(__dirname, '../public/social-media');
const FEED_JSON = path.join(__dirname, '../public/social-feed.json');

// Liens vers vos autres réseaux affichés sous chaque publication
const OTHER_PROFILES = {
  facebook: "https://facebook.com",
  tiktok: "https://tiktok.com"
};

async function downloadMedia(url, folderPath, publicPrefix, fileName) {
  const res = await fetch(url);
  if (!res.ok) return null;
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(folderPath, fileName), buffer);
  return `${publicPrefix}/${fileName}`;
}

async function fetchStories() {
  if (!fs.existsSync(STORIES_DIR)) fs.mkdirSync(STORIES_DIR, { recursive: true });
  let stories = fs.existsSync(STORIES_JSON) ? JSON.parse(fs.readFileSync(STORIES_JSON, 'utf8')) : [];
  const existingIds = new Set(stories.map(s => s.id));
  let hasNew = false;

  const url = `https://facebook.com{IG_USER_ID}/stories?fields=id,media_type,media_url,timestamp&access_token=${IG_TOKEN}`;
  const res = await (await fetch(url)).json();

  if (res.data) {
    for (const story of res.data) {
      if (!existingIds.has(story.id) && story.media_url) {
        const ext = story.media_type === 'VIDEO' ? 'mp4' : 'jpg';
        const localUrl = await downloadMedia(story.media_url, STORIES_DIR, '/stories', `${story.id}.${ext}`);
        if (localUrl) {
          stories.unshift({
            id: story.id,
            type: story.media_type,
            url: localUrl,
            timestamp: story.timestamp
          });
          hasNew = true;
        }
      }
    }
  }

  if (hasNew) {
    fs.writeFileSync(STORIES_JSON, JSON.stringify(stories, null, 2));
    console.log("Stories mises à jour.");
  }
}

async function fetchPostsAndReels() {
  if (!fs.existsSync(FEED_DIR)) fs.mkdirSync(FEED_DIR, { recursive: true });
  let feed = fs.existsSync(FEED_JSON) ? JSON.parse(fs.readFileSync(FEED_JSON, 'utf8')) : [];
  const existingIds = new Set(feed.map(item => item.id));
  let hasNew = false;

  const url = `https://facebook.com{IG_USER_ID}/media?fields=id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp&limit=12&access_token=${IG_TOKEN}`;
  const res = await (await fetch(url)).json();

  if (res.data) {
    for (const post of res.data) {
      if (!existingIds.has(post.id)) {
        const sourceUrl = post.media_url || post.thumbnail_url;
        const isVideo = Boolean(post.media_url && post.media_type === 'VIDEO');
        const ext = isVideo ? 'mp4' : 'jpg';

        const localUrl = sourceUrl ? await downloadMedia(sourceUrl, FEED_DIR, '/social-media', `ig_${post.id}.${ext}`) : null;

        if (localUrl) {
          feed.unshift({
            id: post.id,
            format: post.media_product_type === 'REELS' ? 'reel' : 'post',
            isVideoPreviewOnly: !post.media_url,
            caption: post.caption || '',
            url: localUrl,
            timestamp: post.timestamp,
            links: {
              instagram: post.permalink,
              ...OTHER_PROFILES
            }
          });
          hasNew = true;
        }
      }
    }
  }

  if (hasNew) {
    feed.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    fs.writeFileSync(FEED_JSON, JSON.stringify(feed, null, 2));
    console.log("Posts et Reels mis à jour.");
  }
}

async function run() {
  await fetchStories();
  await fetchPostsAndReels();
}

run();
