INSERT OR IGNORE INTO entries (
  id, slug, title, excerpt, content_md, status,
  cover_image_key, created_at, updated_at, published_at
) VALUES (
  'sample001',
  'on-becoming-slower',
  'On becoming slower',
  'A first note on patience, presence, and learning to walk instead of rush.',
  'There is a kind of hurry that wears the soul thin — not the hurry of duty, but the hurry of proving.

I am learning, slowly, that **faithfulness is often quiet**. It shows up when no one applauds. It looks like choosing gentleness when sharpness would feel more satisfying.

> Perhaps the point is not to become impressive, but to become true.

Tonight I am grateful for small things: a cup of tea, an unhurried prayer, the simple hope that tomorrow I might love a little better than I did today.',
  'published',
  NULL,
  datetime('now'),
  datetime('now'),
  datetime('now')
);
