# Nakaiy · ނަކަތް

A Dhivehi-first web calendar for the Maldives’ traditional Nakaiy seasons. See today’s Nakaiy in Maldives time, find out whether it falls in Iruvai or Hulhangu, and browse all 27 periods from an interactive timeline.

The calendar covers the Maldives. The climate figures are historical averages for the northern Maldives and may differ from current conditions.

## What you can do

- See the current Nakaiy, its date range, and how far through the period you are.
- Select any period from the timeline, step through with Previous and Next, or return to Today.
- Explore historical averages for temperature, rain, wind, sunshine, and cloud cover.

## How it’s built

Astro generates the pages, React powers the interactive calendar, and Tailwind CSS styles the interface. The [calendar logic](src/lib/nakaiy.ts) and [historical climate figures](src/lib/nakaiy-climate.ts) live separately from the [dashboard](src/components/NakaiyDashboard.tsx).

## Data sources

| Source | Used for |
| --- | --- |
| [Elysian Maldives](https://elysianmaldives.com/nakaiy-monsoon-calendar/) | Traditional Nakaiy dates and monsoon groupings |
| [Nakaiy Nevi](https://shaheeilyas.com/nakaiynevi/list/) | Cross-checking the date ranges, including October 31 |
| [Maldives Meteorological Service](https://v2.meteorology.gov.mv/content/awareness/nakaiy) | Historical climate figures for the northern Maldives |
