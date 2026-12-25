CREATE TABLE social_users (
  user_id INTEGER PRIMARY KEY,
  handle VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE follows (
  follower_id INTEGER NOT NULL REFERENCES social_users(user_id),
  followee_id INTEGER NOT NULL REFERENCES social_users(user_id),
  followed_at TEXT NOT NULL,
  PRIMARY KEY (follower_id, followee_id),
  CHECK (follower_id <> followee_id)
);

CREATE TABLE posts (
  post_id INTEGER PRIMARY KEY,
  author_id INTEGER NOT NULL REFERENCES social_users(user_id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

INSERT INTO social_users VALUES (1, '@alice'), (2, '@bob'), (3, '@charlie'), (4, '@dana');
INSERT INTO follows VALUES
  (1, 2, '2026-01-01'), (2, 1, '2026-01-02'), -- mutual
  (1, 3, '2026-01-05'), (2, 3, '2026-01-06'), (3, 4, '2026-01-07');
INSERT INTO posts VALUES
  (10, 2, 'B+ trees are everywhere!', '2026-04-01T08:00:00Z'),
  (11, 3, 'Why keyset pagination wins.', '2026-04-01T09:00:00Z'),
  (12, 4, 'Testing MVCC snapshots.', '2026-04-01T09:00:00Z'); -- tie timestamp!
