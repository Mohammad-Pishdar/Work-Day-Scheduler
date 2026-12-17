# Work Day Scheduler

A small, static work-day planner for notes from 9 AM through 5 PM. Time blocks show whether each hour is past, current, or upcoming, based on your device’s local time.

## Run it

No installation or build step is needed. Download or clone this repository and open `index.html` in a current browser. The app uses plain HTML, CSS, and JavaScript and does not load third-party services.

## Use it

Type a note into an hour’s text area and select **Save**. Saved notes stay in that browser’s local storage on that device; they are not synced or backed up. Clearing browser data or switching browsers/devices can remove or hide them.

Existing schedules stored under `timeBlockNotes` keep their original array format and are loaded without a migration. Saving a time block updates that block’s existing entry instead of adding another duplicate. If saved data cannot be read, the app reports the problem and disables saving rather than replacing it.

## Demo

The previously listed GitHub Pages demo could not be verified: the published hostname did not resolve during this refresh. No live demo link is provided until it can be checked.

## Attribution

This is Mohammad Pishdar’s personal coding-bootcamp project. The original project credits instructor Toby Rahilly. The repository does not identify a specific course name.

## Tests

With Node.js installed, run:

```sh
node --test test/*.test.js
```

## License

MIT. See [LICENSE](LICENSE).
