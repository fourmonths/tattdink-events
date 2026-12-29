# Tattoo events on tattd.ink

`events.json` is the list shown at https://tattd.ink/events. The site rereads it about once an hour, so a change pushed to `main` goes live without publishing the site. This project is public: event facts only, nothing private.

## What counts

- US tattoo conventions, expos and festivals open to the public, with a set venue and dates. No shop parties, guest spots, trade-only events or online events.
- Dates and venue must come from the organizer's own site or social page, or the venue's site. A listing site is only a lead. If sources disagree, use the organizer. If the organizer hasn't posted it, leave it out.
- Leave out `hours`, `tickets` or `note` when the organizer hasn't posted them. Never guess.

## Confirmed directly by the organizer

These came straight from the organizer and beat older details still on their site. Don't change them back unless the organizer posts something newer.

- Tampa Tattoo Arts Festival, October 22 to 24, 2027: Florida State Fairgrounds, not the Tampa Convention Center (confirmed December 29, 2026).
- Tattoo Fest shows, 2027: Friday 1 pm to 10 pm, Saturday 11 am to 10 pm, Sunday 11 am to 7 pm (confirmed December 29, 2026).
- Cedar Rapids Tattoo Festival, September 10 to 12, 2027: Cedar Rapids Convention Complex, 350 1st Ave NE (confirmed December 29, 2026).

## Fields

`slug` (name and year, never changed later), `name`, `start` and `end` (YYYY-MM-DD, in the event's own time), `venue`, `city`, `state` (two letters), `hours` (one entry for each day, like "2 pm to 11 pm"), `tickets`, `note`, `url` (the organizer's page, https), `checked` (the day the details were last confirmed).

Write in plain words of your own, no em dashes, no hype and no text copied from an event's site.

## Changing it

1. Edit `events.json`.
2. Run `node check.mjs`. It removes ended events and stops on mistakes. Fix the entry, never the check.
3. Commit and push to `main`.
