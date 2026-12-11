create table if not exists items (
  id bigint generated always as identity primary key,
  name text not null,
  cat text not null,
  price int not null default 0 check (price >= 0),
  cost int not null default 0 check (cost >= 0),
  stock int not null default 0 check (stock >= 0),
  svc boolean not null default false,
  off boolean not null default false,
  img text
);

create table if not exists transactions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  total int not null,
  profit int not null,
  method text not null default 'Cash' check (method in ('Cash', 'QRIS')),
  paid int not null default 0,
  cust text,
  due date,
  cash int,
  change int,
  void boolean not null default false
);

create table if not exists transaction_lines (
  id bigint generated always as identity primary key,
  tx_id bigint not null references transactions(id) on delete cascade,
  item_id bigint,
  name text not null,
  qty int not null check (qty > 0),
  price int not null,
  cost int not null,
  svc boolean not null default false,
  cust text
);

create table if not exists payments (
  id bigint generated always as identity primary key,
  tx_id bigint not null references transactions(id) on delete cascade,
  created_at timestamptz not null default now(),
  amount int not null check (amount > 0)
);

create table if not exists settings (key text primary key, value text);

create or replace function checkout(lines jsonb, meta jsonb) returns bigint
language plpgsql as $$
declare l jsonb; tid bigint; t int := 0; p int := 0; paid_amt int;
begin
  if jsonb_array_length(lines) = 0 then raise exception 'Keranjang kosong'; end if;
  for l in select * from jsonb_array_elements(lines) loop
    if not (l->>'svc')::boolean then
      update items set stock = stock - (l->>'qty')::int
        where id = (l->>'item_id')::bigint and stock >= (l->>'qty')::int;
      if not found then raise exception 'Stok % tidak cukup', l->>'name'; end if;
    end if;
    t := t + (l->>'price')::int * (l->>'qty')::int;
    p := p + ((l->>'price')::int - (l->>'cost')::int) * (l->>'qty')::int;
  end loop;
  paid_amt := coalesce((meta->>'paid')::int, t);
  if paid_amt < 0 or paid_amt > t then raise exception 'Jumlah dibayar tidak valid'; end if;
  insert into transactions(total, profit, method, paid, cust, due, cash, change)
  values (t, p, coalesce(meta->>'method', 'Cash'), paid_amt, nullif(meta->>'cust', ''),
          nullif(meta->>'due', '')::date, nullif(meta->>'cash', '')::int, nullif(meta->>'change', '')::int)
  returning id into tid;
  insert into transaction_lines(tx_id, item_id, name, qty, price, cost, svc, cust)
  select tid, (x->>'item_id')::bigint, x->>'name', (x->>'qty')::int, (x->>'price')::int,
         (x->>'cost')::int, (x->>'svc')::boolean, nullif(x->>'cust', '')
  from jsonb_array_elements(lines) x;
  if paid_amt > 0 then insert into payments(tx_id, amount) values (tid, paid_amt); end if;
  return tid;
end $$;

create or replace function pay_debt(tx bigint, amount int) returns void
language plpgsql as $$
declare r transactions%rowtype;
begin
  select * into r from transactions where id = tx for update;
  if not found or r.void then raise exception 'Transaksi tidak ditemukan atau sudah dibatalkan'; end if;
  if amount < 1 then raise exception 'Isi jumlah bayar: angka bulat minimal 1'; end if;
  if amount > r.total - r.paid then raise exception 'Jumlah melebihi sisa utang'; end if;
  update transactions set paid = paid + amount where id = tx;
  insert into payments(tx_id, amount) values (tx, amount);
end $$;

create or replace function void_tx(tx bigint) returns void
language plpgsql as $$
declare r transactions%rowtype;
begin
  select * into r from transactions where id = tx for update;
  if not found or r.void then return; end if;
  update items set stock = items.stock + s.q
  from (select item_id, sum(qty) as q from transaction_lines where tx_id = tx and not svc group by item_id) s
  where items.id = s.item_id;
  update transactions set void = true where id = tx;
end $$;

create or replace function update_item(item bigint, new_price int, new_cost int, plus int default 0) returns void
language plpgsql as $$
begin
  update items set price = coalesce(new_price, price), cost = coalesce(new_cost, cost),
                   stock = stock + coalesce(plus, 0)
  where id = item;
end $$;

alter table items disable row level security;
alter table transactions disable row level security;
alter table transaction_lines disable row level security;
alter table payments disable row level security;
alter table settings disable row level security;

alter publication supabase_realtime add table items, transactions, transaction_lines, payments, settings;

insert into items(name, cat, price, cost, stock, svc) values
  ('Penjepit Rambut', 'Rambut', 5000, 2500, 50, false),
  ('Ikat Rambut', 'Rambut', 3000, 1200, 80, false),
  ('Roll Rambut', 'Rambut', 15000, 9000, 20, false),
  ('Sisir Rambut', 'Rambut', 8000, 4500, 30, false),
  ('Pita Rambut', 'Rambut', 6000, 3000, 40, false),
  ('Bando', 'Rambut', 10000, 5500, 30, false),
  ('Bandana', 'Rambut', 12000, 7000, 20, false),
  ('Gelang Tangan', 'Perhiasan', 10000, 5000, 40, false),
  ('Gelang Kaki', 'Perhiasan', 10000, 5000, 30, false),
  ('Cincin', 'Perhiasan', 8000, 4000, 50, false),
  ('Kalung', 'Perhiasan', 15000, 8000, 30, false),
  ('Anting-anting', 'Perhiasan', 7000, 3500, 60, false),
  ('Jam Tangan', 'Perhiasan', 45000, 28000, 15, false),
  ('Parfum', 'Kecantikan', 25000, 15000, 25, false),
  ('Kuku Palsu', 'Kecantikan', 12000, 6000, 40, false),
  ('Lipstik', 'Kecantikan', 15000, 8500, 30, false),
  ('Maskara', 'Kecantikan', 15000, 8500, 25, false),
  ('Lip Tint', 'Kecantikan', 12000, 6500, 35, false),
  ('Cermin', 'Kecantikan', 10000, 5500, 20, false),
  ('Topi', 'Fashion', 25000, 14000, 20, false),
  ('Kacamata', 'Fashion', 20000, 11000, 20, false),
  ('Sarung Tangan', 'Fashion', 15000, 8000, 20, false),
  ('Dompet', 'Fashion', 30000, 18000, 15, false),
  ('Gantungan Kunci', 'Fashion', 5000, 2500, 60, false),
  ('Gunting', 'Alat Tulis', 8000, 4500, 25, false),
  ('Kotak Pensil', 'Alat Tulis', 15000, 9000, 20, false),
  ('Alat-alat Tulis', 'Alat Tulis', 5000, 2500, 80, false),
  ('Mainan Anak-anak', 'Anak & Jajan', 15000, 8000, 30, false),
  ('Jajanan', 'Anak & Jajan', 3000, 2000, 100, false),
  ('Jasa Photobooth (per 10 menit)', 'Jasa', 10000, 0, 0, true);
