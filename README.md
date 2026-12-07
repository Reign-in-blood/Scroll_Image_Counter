# Civitai Gallery Tracker

A lightweight quality-of-life userscript for exploring artists' image galleries and image collections on Civitai.

## Why?

If, like me, you enjoy spending hours exploring artists' galleries on Civitai, you've probably opened a creator's page with over 10,000 images and wondered, after several minutes of scrolling: how far have I actually got? 100 images? 500? 1,000? Am I even halfway through?

With the help of ChatGPT, I developed this small, non-intrusive userscript to make browsing large galleries a little more convenient. A floating counter shows your approximate progress as you scroll, so you always know how far you've explored.

![Civitai Gallery Tracker in action](images/Capture%20d%E2%80%99%C3%A9cran%202026-12-07%20105759.png)

## Features

- Automatically detects the total number of images in the creator's gallery.
- Supports image collections and learns their total from collection cards viewed in a listing.
- Counts unique image IDs as the gallery loads.
- Displays the count, percentage, progress bar and estimated number of remaining images.
- Resets when the gallery URL changes.
- Draggable counter with a locally remembered position (double-click the title to reset).
- No configuration required.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. [Install Civitai Gallery Tracker](https://raw.githubusercontent.com/Reign-in-blood/Scroll_Image_Counter/master/Scroll_Image_Counter.user.js).
3. Confirm the installation in Tampermonkey.
4. Open a creator's **Images** tab or an image collection on civitai.com or civitai.red. The counter appears automatically.

## Privacy and Terms of Service

This is strictly a client-side quality-of-life enhancement designed to respect Civitai's Terms of Service. The script only reads information already present in the page and adds a local visual overlay.

- No additional requests to Civitai or its API.
- No automated scrolling, downloading or interaction.
- No external transmission of browsing data.
- Collection IDs and displayed totals are cached locally in your browser.
- No bypass of access restrictions or manipulation of site statistics.

This is an unofficial community project, not affiliated with or endorsed by Civitai. On December 7, 2026, I contacted support@civitai.com by email to request confirmation that the script may be used and shared in accordance with Civitai's Terms of Service. A response is currently pending. Please follow Civitai's current rules when using the script.

## Moving the counter

The counter starts 120 px from the top and 180 px from the left. Drag its **Gallery Tracker** title to move it. Its position is saved locally in your browser and restored after a page refresh. Double-click the title to reset to the default position.

## Notes

For image collections, visit a collection listing first so the script can learn the displayed item count. When you open the collection, the cached total enables the progress bar and percentage. Totals are stored locally for up to 30 days, separately on each domain, and refreshed when the collection card is seen again. Abbreviated totals are marked with `~`. If no cached total is available, only the running image count is shown. Cached totals may be outdated or differ from the filtered gallery. No extra API requests are made.

The counter estimates how many unique images have appeared in the page during the current browsing session, not your exact scroll position. Preloaded images and active filters can affect the estimate. A page refresh resets the count, and future Civitai interface changes may require an update.

Feedback and bug reports are welcome through [GitHub Issues](https://github.com/Reign-in-blood/Scroll_Image_Counter/issues).
