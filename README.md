# Telegram Escrow Bot

A simple group escrow bot. The bot tracks each deal's status; you (the admin)
still handle the actual crypto transfers manually, but the bot keeps everyone
on the same page and removes the need for you to track everything in your head/DMs.

## How it works

1. Seller: `/newdeal <amount> <currency> <description>`
   - Example: `/newdeal 50 USDT Selling a verified TikTok account`
2. Buyer: `/jointdeal <id>` — bot shows the deposit address and tells the buyer
   to send funds and reference the deal ID.
3. Buyer: `/paid <id>` once they've sent the funds.
4. Admin: `/confirmpayment <id>` after verifying the transaction on-chain.
5. After payment is confirmed, there are two ways to handle delivery:
   - **Direct**: Seller delivers straight to the buyer, then runs `/delivered <id>`.
     Buyer then runs `/release <id>`.
   - **Admin-verified**: Seller DMs the bot `/submitaccount <id> <details>` (private
     chat only, so credentials don't end up in the group). Admin reviews with
     `/review <id>` (DM only), and if it checks out, forwards it to the buyer
     with `/forward <id>` (DM only). Buyer then runs `/release <id>`.
6. Buyer: `/release <id>` once they're happy — this tells the admin to pay the seller out.
7. Anyone involved: `/dispute <id> <reason>` at any point after payment, if something's wrong.
8. Admin: `/resolve <id> refund|release` to close out a dispute.

**Important**: for the admin-verified flow to work, the buyer needs to have
sent the bot `/start` in a private chat at least once — Telegram doesn't allow
bots to message users who haven't done this first.

Other commands: `/deal <id>` (status), `/mydeals`, `/cancel <id>`, `/start` (help).

## Setup

### 1. Create the bot
- Message [@BotFather](https://t.me/BotFather) on Telegram
- `/newbot` and follow the prompts
- Copy the token it gives you

### 2. Get your Telegram user ID
- Message [@userinfobot](https://t.me/userinfobot) — it replies with your numeric ID
- This goes in `ADMIN_IDS`. Add multiple admins comma-separated.

### 3. Local setup (optional, for testing)
```
cp .env.example .env
# fill in BOT_TOKEN, ADMIN_IDS, and your wallet addresses
npm install
node bot.js
```

### 4. Add the bot to your group
- Open your Telegram group → Add member → search for your bot's username
- Give it permission to send messages (admin rights aren't required for the bot itself)

## Deploying to Railway

1. Push this folder to a GitHub repo (you mentioned you prefer uploading files
   directly to GitHub, which works fine here).
2. In Railway: New Project → Deploy from GitHub repo → select this repo.
   Railway will detect the `Dockerfile` automatically.
3. In Railway → Variables, set:
   - `BOT_TOKEN`
   - `ADMIN_IDS`
   - `USDT_ADDRESS` / `BTC_ADDRESS` / `TON_ADDRESS` (whichever you use)
4. Add a Volume (Railway → your service → Volumes) mounted at `/data` so
   `deals.json` survives redeploys. Without this, deal history resets on every deploy.
5. Deploy. Check the logs for "Escrow bot started." and `Admins: [...]`.

## Notes / things to consider extending later

- **Payment verification is manual** — you still check the blockchain yourself
  before running `/confirmpayment`. This is the safest starting point; automated
  on-chain verification (e.g. via a block explorer API per currency) could be
  added later but adds complexity and failure modes.
- **One deposit address per currency** for everyone is simple but means you
  must match incoming transactions to deal IDs manually (hence asking buyers
  to include the deal ID as a memo/note). Per-deal addresses are possible but
  require wallet infrastructure (e.g. HD wallets) — let me know if you want
  to go that route later.
- **Group vs DM**: right now everything happens in the group chat, which is
  transparent (good for trust) but means wallet addresses are posted publicly.
  You could switch `/jointdeal` to reply via DM if you'd prefer addresses stay private.
- `deals.json` is the entire database. Back it up periodically if you want
  extra safety, e.g. download it from the Railway volume occasionally.
