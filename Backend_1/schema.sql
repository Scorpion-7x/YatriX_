-- YatriX database schema (PostgreSQL)
-- Runs automatically when the backend starts. Every statement is safe to re-run.

-- ============ Users ============
CREATE TABLE IF NOT EXISTS users (
    user_id        VARCHAR(20)  PRIMARY KEY,               -- e.g. USR-1A2B3C4D
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(255) NOT NULL UNIQUE,           -- always stored lowercase
    password_hash  TEXT         NOT NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============ Trips ============
CREATE TABLE IF NOT EXISTS trips (
    trip_id         VARCHAR(20)  PRIMARY KEY,              -- e.g. TRIP-1A2B3C4D
    user_id         VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    destination     VARCHAR(150) NOT NULL,
    start_location  VARCHAR(150) NOT NULL,
    start_date      DATE         NOT NULL,
    end_date        DATE         NOT NULL,

    -- Smart planning preferences
    budget          INTEGER      CHECK (budget IS NULL OR budget >= 0),   -- total budget in INR
    travellers      SMALLINT     NOT NULL DEFAULT 1 CHECK (travellers BETWEEN 1 AND 50),
    travel_type     VARCHAR(20)  NOT NULL DEFAULT 'self'
                    CHECK (travel_type IN ('self', 'solo', 'couple', 'family', 'group', 'agency')),
    interests       TEXT[]       NOT NULL DEFAULT '{}',

    -- Filled in automatically from the place names (geocoding) and OSRM
    start_latitude  DOUBLE PRECISION,
    start_longitude DOUBLE PRECISION,
    dest_latitude   DOUBLE PRECISION,
    dest_longitude  DOUBLE PRECISION,
    route_km        DOUBLE PRECISION,
    route_minutes   DOUBLE PRECISION,

    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT trip_dates_valid CHECK (end_date >= start_date)
);
CREATE INDEX IF NOT EXISTS idx_trips_user ON trips(user_id);

-- ============ Day-by-day plan items of a trip ============
CREATE TABLE IF NOT EXISTS trip_plan_items (
    item_id     VARCHAR(20)  PRIMARY KEY,                  -- e.g. ITEM-1A2B3C4D
    trip_id     VARCHAR(20)  NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
    day_number  SMALLINT     NOT NULL CHECK (day_number >= 1),
    slot        VARCHAR(10)  NOT NULL CHECK (slot IN ('morning', 'afternoon', 'evening')),
    title       VARCHAR(200) NOT NULL,
    category    VARCHAR(20)  NOT NULL,                     -- culture, nature, food, transport, ...
    is_indoor   BOOLEAN      NOT NULL DEFAULT FALSE,
    latitude    DOUBLE PRECISION,
    longitude   DOUBLE PRECISION,
    notes       TEXT,
    is_custom   BOOLEAN      NOT NULL DEFAULT FALSE,       -- added by the user, not generated
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_plan_items_trip ON trip_plan_items(trip_id);

-- ============ Spare indoor places for a trip (used when weather turns bad) ============
CREATE TABLE IF NOT EXISTS trip_backup_places (
    backup_id   VARCHAR(20)  PRIMARY KEY,                  -- e.g. BKP-1A2B3C4D
    trip_id     VARCHAR(20)  NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
    title       VARCHAR(200) NOT NULL,
    category    VARCHAR(20)  NOT NULL,
    latitude    DOUBLE PRECISION,
    longitude   DOUBLE PRECISION,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_backup_places_trip ON trip_backup_places(trip_id);

-- ============ Saved places ============
CREATE TABLE IF NOT EXISTS saved_places (
    place_id    VARCHAR(20)  PRIMARY KEY,                  -- e.g. PLACE-1A2B3C4D
    user_id     VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    name        VARCHAR(150) NOT NULL,
    latitude    DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude   DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    category    VARCHAR(30)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
-- One user can't save the same place name twice (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS uq_saved_place_name ON saved_places(user_id, LOWER(name));

-- =====================================================================
-- Phase 2: Explore & Travel Communities, Updates & Recommendations
-- =====================================================================

-- A community ("Place") for one destination
CREATE TABLE IF NOT EXISTS communities (
    community_id  VARCHAR(20)  PRIMARY KEY,                -- e.g. CPL-1A2B3C4D
    name          VARCHAR(150) NOT NULL,
    region        VARCHAR(150),
    description   TEXT,
    latitude      DOUBLE PRECISION,
    longitude     DOUBLE PRECISION,
    created_by    VARCHAR(20)  REFERENCES users(user_id) ON DELETE SET NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_community_name ON communities(LOWER(name));

CREATE TABLE IF NOT EXISTS community_members (
    community_id  VARCHAR(20)  NOT NULL REFERENCES communities(community_id) ON DELETE CASCADE,
    user_id       VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    joined_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    PRIMARY KEY (community_id, user_id)
);

CREATE TABLE IF NOT EXISTS posts (
    post_id             VARCHAR(20)  PRIMARY KEY,          -- e.g. POST-1A2B3C4D
    community_id        VARCHAR(20)  NOT NULL REFERENCES communities(community_id) ON DELETE CASCADE,
    user_id             VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    post_type           VARCHAR(10)  NOT NULL DEFAULT 'post'
                        CHECK (post_type IN ('post', 'question', 'tip', 'gem', 'update', 'poll')),
    title               VARCHAR(150) NOT NULL,
    body                TEXT         NOT NULL DEFAULT '',
    media_url           TEXT,                              -- link to a photo or video
    accepted_comment_id VARCHAR(20),                       -- best answer, for questions
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_posts_community ON posts(community_id, created_at DESC);

CREATE TABLE IF NOT EXISTS comments (
    comment_id  VARCHAR(20)  PRIMARY KEY,                  -- e.g. CMT-1A2B3C4D
    post_id     VARCHAR(20)  NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    user_id     VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    body        TEXT         NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id);

-- One vote per user per post: +1 (up) or -1 (down)
CREATE TABLE IF NOT EXISTS post_votes (
    post_id   VARCHAR(20)  NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    user_id   VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    value     SMALLINT     NOT NULL CHECK (value IN (-1, 1)),
    voted_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS poll_options (
    option_id  VARCHAR(20)  PRIMARY KEY,                   -- e.g. OPT-1A2B3C4D
    post_id    VARCHAR(20)  NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    text       VARCHAR(100) NOT NULL,
    position   SMALLINT     NOT NULL
);

-- One poll answer per user per poll (can be changed)
CREATE TABLE IF NOT EXISTS poll_votes (
    post_id    VARCHAR(20)  NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    option_id  VARCHAR(20)  NOT NULL REFERENCES poll_options(option_id) ON DELETE CASCADE,
    user_id    VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, user_id)
);

-- Score and comment count for every post, used by all feeds
CREATE OR REPLACE VIEW post_stats AS
SELECT p.post_id,
       COALESCE(v.score, 0)          AS score,
       COALESCE(v.upvotes, 0)        AS upvotes,
       COALESCE(c.comment_count, 0)  AS comment_count
FROM posts p
LEFT JOIN (SELECT post_id, SUM(value) AS score, COUNT(*) FILTER (WHERE value = 1) AS upvotes
           FROM post_votes GROUP BY post_id) v ON v.post_id = p.post_id
LEFT JOIN (SELECT post_id, COUNT(*) AS comment_count
           FROM comments GROUP BY post_id) c ON c.post_id = p.post_id;

-- Starter communities so Explore isn't empty on a fresh database
INSERT INTO communities (community_id, name, region, description, latitude, longitude) VALUES
    ('CPL-JAIPUR01', 'Jaipur',    'Rajasthan, India',        'The Pink City: forts, palaces, bazaars and Rajasthani food.', 26.9196, 75.7878),
    ('CPL-GOA00001', 'Goa',       'Goa, India',              'Beaches, Portuguese heritage, seafood and nightlife.',        15.4909, 73.8278),
    ('CPL-MANALI01', 'Manali',    'Himachal Pradesh, India', 'Mountains, snow, treks and cafés in the Kullu valley.',       32.2396, 77.1887),
    ('CPL-AGRA0001', 'Agra',      'Uttar Pradesh, India',    'Home of the Taj Mahal, Agra Fort and Mughal history.',        27.1767, 78.0081),
    ('CPL-VARANASI', 'Varanasi',  'Uttar Pradesh, India',    'Ghats, Ganga aarti, temples and old-city lanes.',             25.3176, 82.9739),
    ('CPL-RISHIKSH', 'Rishikesh', 'Uttarakhand, India',      'Yoga, rafting, the Ganga and Himalayan foothills.',           30.0869, 78.2676),
    ('CPL-UDAIPUR1', 'Udaipur',   'Rajasthan, India',        'The City of Lakes: palaces, sunsets and boat rides.',         24.5854, 73.7125),
    ('CPL-MUNNAR01', 'Munnar',    'Kerala, India',           'Tea gardens, misty hills and waterfalls.',                    10.0889, 77.0595)
ON CONFLICT DO NOTHING;

-- =====================================================================
-- Phase 3: Discover - destination guides, trending places
-- =====================================================================

CREATE TABLE IF NOT EXISTS destination_guides (
    guide_id        VARCHAR(30)  PRIMARY KEY,              -- e.g. jaipur
    name            VARCHAR(100) NOT NULL,
    region          VARCHAR(150) NOT NULL,
    tagline         VARCHAR(200) NOT NULL,
    overview        TEXT         NOT NULL,
    best_time       VARCHAR(150) NOT NULL,
    ideal_days      VARCHAR(30)  NOT NULL,
    budget_min      INTEGER      NOT NULL CHECK (budget_min >= 0),   -- per person per day, INR
    budget_max      INTEGER      NOT NULL CHECK (budget_max >= budget_min),
    how_to_reach    TEXT[]       NOT NULL DEFAULT '{}',
    food            TEXT[]       NOT NULL DEFAULT '{}',
    tips            TEXT[]       NOT NULL DEFAULT '{}',
    tags            TEXT[]       NOT NULL DEFAULT '{}',
    latitude        DOUBLE PRECISION NOT NULL,
    longitude       DOUBLE PRECISION NOT NULL,
    wiki_title      VARCHAR(200),                          -- Wikipedia page used for the photo
    image_url       TEXT,                                  -- cached from Wikipedia
    thumb_url       TEXT,
    image_fetched   BOOLEAN      NOT NULL DEFAULT FALSE,
    featured_rank   SMALLINT     NOT NULL DEFAULT 100      -- default order when nothing is trending
);

CREATE TABLE IF NOT EXISTS guide_attractions (
    attraction_id   VARCHAR(40)  PRIMARY KEY,              -- e.g. jaipur-1
    guide_id        VARCHAR(30)  NOT NULL REFERENCES destination_guides(guide_id) ON DELETE CASCADE,
    position        SMALLINT     NOT NULL,
    name            VARCHAR(150) NOT NULL,
    category        VARCHAR(20)  NOT NULL,
    description     TEXT         NOT NULL,
    latitude        DOUBLE PRECISION,
    longitude       DOUBLE PRECISION,
    wiki_title      VARCHAR(200),
    image_url       TEXT,
    thumb_url       TEXT,
    image_fetched   BOOLEAN      NOT NULL DEFAULT FALSE,
    UNIQUE (guide_id, position)
);

-- Who opened which guide (used for "trending")
CREATE TABLE IF NOT EXISTS guide_views (
    guide_id   VARCHAR(30)  NOT NULL REFERENCES destination_guides(guide_id) ON DELETE CASCADE,
    user_id    VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    viewed_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_guide_views ON guide_views(guide_id, viewed_at);

-- Communities for the two guide destinations that weren't in the first list
INSERT INTO communities (community_id, name, region, description, latitude, longitude) VALUES
    ('CPL-DARJEELG', 'Darjeeling', 'West Bengal, India', 'Tea gardens, the toy train and sunrise over Kanchenjunga.', 27.0410, 88.2663),
    ('CPL-HAMPI001', 'Hampi',      'Karnataka, India',   'Ruins of the Vijayanagara Empire among giant boulders.',    15.3350, 76.4600)
ON CONFLICT DO NOTHING;

-- ============ Group trips: who is travelling and how much each person pays ============
ALTER TABLE trips ADD COLUMN IF NOT EXISTS split_mode VARCHAR(10) NOT NULL DEFAULT 'equal';
DO $$ BEGIN
    ALTER TABLE trips ADD CONSTRAINT trips_split_mode_check CHECK (split_mode IN ('equal', 'custom'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS trip_members (
    trip_id       VARCHAR(20)  NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
    user_id       VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    role          VARCHAR(10)  NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
    share_amount  INTEGER      NOT NULL DEFAULT 0 CHECK (share_amount >= 0),   -- INR this person should pay
    joined_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    PRIMARY KEY (trip_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_trip_members_user ON trip_members(user_id);

-- Every trip owner is also a member of their own trip (fills in trips made before this phase)
INSERT INTO trip_members (trip_id, user_id, role, share_amount)
SELECT trip_id, user_id, 'owner', COALESCE(budget, 0) FROM trips
ON CONFLICT DO NOTHING;

-- ============ Payments made through the gateway (Razorpay, or demo mode without keys) ============
CREATE TABLE IF NOT EXISTS payments (
    payment_id           VARCHAR(20)  PRIMARY KEY,         -- e.g. PAY-1A2B3C4D
    trip_id              VARCHAR(20)  NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
    user_id              VARCHAR(20)  NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    amount               INTEGER      NOT NULL CHECK (amount > 0),              -- INR (Razorpay gets paise)
    currency             CHAR(3)      NOT NULL DEFAULT 'INR',
    note                 VARCHAR(120),
    status               VARCHAR(10)  NOT NULL DEFAULT 'created'
                         CHECK (status IN ('created', 'paid', 'failed')),
    provider             VARCHAR(10)  NOT NULL CHECK (provider IN ('razorpay', 'demo')),
    provider_order_id    VARCHAR(60)  NOT NULL UNIQUE,
    provider_payment_id  VARCHAR(60)  UNIQUE,
    provider_signature   VARCHAR(128),
    failure_reason       VARCHAR(200),
    created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    paid_at              TIMESTAMPTZ,
    CHECK (status <> 'paid' OR (provider_payment_id IS NOT NULL AND paid_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_payments_trip ON payments(trip_id, user_id);

-- How much each member has paid against their share
CREATE OR REPLACE VIEW member_contributions AS
SELECT m.trip_id, m.user_id, m.role, m.share_amount, m.joined_at,
       COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'paid'), 0)::INTEGER AS paid_amount,
       GREATEST(m.share_amount - COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'paid'), 0), 0)::INTEGER AS remaining
FROM trip_members m
LEFT JOIN payments p ON p.trip_id = m.trip_id AND p.user_id = m.user_id
GROUP BY m.trip_id, m.user_id, m.role, m.share_amount, m.joined_at;

-- Photos are now saved as web-sized Wikimedia thumbnails: re-fetch anything missing or saved the old way
UPDATE destination_guides SET image_fetched = FALSE WHERE image_url IS NULL OR image_url NOT LIKE '%/thumb/%';
UPDATE guide_attractions  SET image_fetched = FALSE WHERE image_url IS NULL OR image_url NOT LIKE '%/thumb/%';
