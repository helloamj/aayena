import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) console.warn('[db] DATABASE_URL is not set — the API will fail on any order request.');

export const pool = new pg.Pool({
  connectionString: url,
  ssl: url && !/localhost|127\.0\.0\.1/.test(url) ? {rejectUnauthorized: false} : false,
  max: 5,
});

export const q = (text, params) => pool.query(text, params);

export const SCHEMA = `
create table if not exists orders (
  id            serial primary key,
  code          text unique not null,
  token         text not null,
  status        text not null default 'new',
  name          text not null,
  phone         text not null,
  email         text not null,
  address       text not null,
  city          text not null,
  pincode       text not null,
  call_slot     text,
  call_days     text,
  items         jsonb not null default '[]',
  notes         text,
  is_gift       boolean not null default false,
  checklist     jsonb not null default '{}',
  final_price   integer,
  delivery_date text,
  design_note   text,
  change_note   text,
  courier       text,
  tracking      text,
  tracking_url  text,
  history       jsonb not null default '[]',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists orders_status_idx on orders(status);
create index if not exists orders_created_idx on orders(created_at desc);

create table if not exists order_images (
  id         serial primary key,
  order_id   integer not null references orders(id) on delete cascade,
  mime       text not null,
  data       bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists order_images_order_idx on order_images(order_id);

create sequence if not exists order_code_seq start 1001;

/* ---------- shop: customers, addresses, orders, comments ---------- */
create table if not exists users (
  id          serial primary key,
  google_sub  text unique not null,
  email       text not null,
  name        text,
  picture     text,
  phone       text,
  blocked     boolean not null default false,
  created_at  timestamptz not null default now(),
  last_login  timestamptz not null default now()
);
create index if not exists users_email_idx on users(email);

create table if not exists addresses (
  id          serial primary key,
  user_id     integer not null references users(id) on delete cascade,
  name        text not null,
  phone       text not null,
  line1       text not null,
  line2       text,
  city        text not null,
  state       text not null,
  pincode     text not null,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists addresses_user_idx on addresses(user_id);

create table if not exists shop_orders (
  id                  serial primary key,
  code                text unique not null,
  user_id             integer not null references users(id),
  status              text not null default 'placed',
  payment_status      text not null default 'pending',
  items               jsonb not null,
  subtotal            integer not null,
  shipping            integer not null default 0,
  total               integer not null,
  address             jsonb not null,
  email               text not null,
  notes               text,
  is_gift             boolean not null default false,
  gift_note           text,
  payment_link        text,
  razorpay_order_id   text,
  razorpay_payment_id text,
  paid_at             timestamptz,
  courier             text,
  tracking            text,
  tracking_url        text,
  admin_note          text,
  history             jsonb not null default '[]',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists shop_orders_user_idx on shop_orders(user_id, created_at desc);
create index if not exists shop_orders_status_idx on shop_orders(status);
create sequence if not exists shop_code_seq start 10001;

create table if not exists comments (
  id          serial primary key,
  product_id  text not null,
  user_id     integer not null references users(id) on delete cascade,
  body        text not null,
  rating      smallint,
  reply       text,
  replied_at  timestamptz,
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists comments_product_idx on comments(product_id, created_at desc);

create table if not exists messages (
  id          serial primary key,
  kind        text not null,
  name        text,
  email       text,
  city        text,
  mirror      text,
  body        text,
  created_at  timestamptz not null default now()
);

create table if not exists product_overrides (
  product_id  text primary key,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);

alter table orders add column if not exists user_id integer references users(id);
alter table orders add column if not exists kind text not null default 'custom';
`;

export async function migrate() {
  await q(SCHEMA);
}
