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
`;

export async function migrate() {
  await q(SCHEMA);
}
