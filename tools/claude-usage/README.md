# Claude Code usage

Shows your Claude Code tokens and estimated cost on one local page. It reads the logs already on this computer. It uses no tokens and sends nothing online.

Double-click `usage-dashboard.cmd` to build and open the page. Run it again to refresh. It needs Node.js.

- **Accounts:** it reads every `.claude*` folder in your home folder and splits the cost by the account signed in at the time. "Not recorded" means the log does not name an account.
- **Schedule:** double-click `schedule-monthly.cmd` once. Windows then opens the page on the first Monday run of each month. It also updates the numbers quietly every Monday, so no log is deleted before it is read. To stop, run `schedule-monthly.cmd off`.
- **Prices:** edit `prices.json` when Anthropic changes a price or adds a model.
- **History:** Claude Code deletes old logs, 30 days by default. This tool keeps the numbers from every log it has read, in `data/cache.json`. Run it at least every few weeks or use the schedule, and do not delete that file.
- **Privacy:** `data/` holds project names and session titles, so Git ignores it.
