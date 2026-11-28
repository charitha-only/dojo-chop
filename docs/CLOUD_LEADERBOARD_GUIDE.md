# 🌐 Dojo Chop - Online Cloud Leaderboard Setup Guide

Dojo Chop includes a **Universal Cloud Leaderboard Engine** that allows players all over the world to compete on live, global rankings (High Score, Top Coin Collectors, and Max Combos).

You can connect either **Firebase Realtime Database (Recommended - 100% Free)** or **Supabase REST API** in less than 2 minutes without writing any code.

---

## ⚡ Option 1: Firebase Realtime Database (Recommended - 2 Minutes)

Firebase Realtime Database is completely free, does not require a credit card, and works natively over fast REST endpoints.

### Step 1: Create a Free Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** (e.g. name it `dojo-chop`).
3. Disable Google Analytics (optional, to keep it quick), then click **Create project**.

### Step 2: Create Realtime Database
1. In the left sidebar, click **Build** ➔ **Realtime Database**.
2. Click **Create Database**.
3. Choose your nearest region (e.g. `United States (us-central1)` or `Singapore`).
4. Select **Start in test mode** (or read the rules below), and click **Enable**.

### Step 3: Set Open Read/Write Rules
In the **Rules** tab of your Realtime Database, paste the following rules and click **Publish**:
```json
{
  "rules": {
    "leaderboard": {
      ".read": true,
      ".write": true,
      ".indexOn": ["score", "coins", "combo"]
    }
  }
}
```

### Step 4: Copy Database URL & Paste into Game
1. In the **Data** tab, copy your Database URL at the top (it looks like `https://dojo-chop-default-rtdb.firebaseio.com/`).
2. Open the Dojo Chop game (`http://localhost:3000` or on your phone).
3. Open **⚙️ SETTINGS** ➔ scroll to **🌐 ONLINE CLOUD LEADERBOARD**.
4. Paste the URL into **Database URL** and click **💾 SAVE & TEST**.
5. You will see a green checkmark: `🟢 Connected successfully to Firebase Realtime Database!`.

That's it! Every time a game ends, scores are automatically synced to the global cloud leaderboard!

---

## 🐘 Option 2: Supabase (PostgreSQL REST API)

If you prefer Supabase:

### Step 1: Create a Project
1. Go to [Supabase](https://supabase.com/) and create a free project.

### Step 2: Create the `leaderboard` Table
In the **SQL Editor**, run this query:
```sql
create table leaderboard (
  player_id text primary key,
  username text not null,
  score integer default 0,
  coins integer default 0,
  combo integer default 0,
  chops integer default 0,
  badge text default 'Novice',
  country text default '🥷',
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable public read and write access for game clients
alter table leaderboard enable row level security;
create policy "Allow public read" on leaderboard for select using (true);
create policy "Allow public insert/update" on leaderboard for all using (true) with check (true);
```

### Step 3: Copy Credentials into Game Settings
1. Go to **Project Settings** ➔ **API**.
2. Copy **Project URL** (`https://xxxx.supabase.co`).
3. Copy **anon public key**.
4. In Dojo Chop **⚙️ SETTINGS**, choose **Supabase**, paste URL and Anon Key, and click **💾 SAVE & TEST**.

---

## 🔒 Security Best Practices for Production
- You can restrict writes in Firebase rules to only allow higher scores:
```json
{
  "rules": {
    "leaderboard": {
      "$player_id": {
        ".read": true,
        ".write": "!data.exists() || newData.child('score').val() >= data.child('score').val()"
      }
    }
  }
}
```
