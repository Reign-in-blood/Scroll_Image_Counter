# Civitai Gallery Tracker

A lightweight quality-of-life userscript for exploring artists' image and video galleries, as well as image collections, on Civitai.

**Unofficial community project. Not affiliated with or endorsed by Civitai. Use at your own risk.** See [Privacy and Terms of Service](#privacy-and-terms-of-service) for details and Civitai Support's response.

## Why?

If, like me, you enjoy spending hours exploring artists' galleries on Civitai, you've probably opened a creator's page with over 10,000 images and wondered, after several minutes of scrolling: how far have I actually got? 100 images? 500? 1,000? Am I even halfway through?

With the help of ChatGPT, I developed this small, non-intrusive userscript to make browsing large galleries a little more convenient. A floating counter shows your approximate progress as you scroll, so you always know how far you've explored.

![Civitai Gallery Tracker in action](images/Capture%20d%E2%80%99%C3%A9cran%202026-12-07%20105759.png)

## Features

- Automatically detects the total number of images or videos in the corresponding creator tab.
- Supports both **Images** and **Videos** galleries, with independent progress counters when switching between tabs.
- Supports image collections and learns their total from collection cards viewed in a listing.
- Counts unique media IDs as the gallery loads, including video thumbnails.
- Displays the count, percentage, progress bar and estimated number of remaining items.
- Resets when the gallery URL changes.
- Draggable counter with a locally remembered position (double-click the title to reset).
- No configuration required.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. [Install Civitai Gallery Tracker](https://raw.githubusercontent.com/Reign-in-blood/Scroll_Image_Counter/master/Scroll_Image_Counter.user.js).
3. Confirm the installation in Tampermonkey.
4. Open a creator's **Images** or **Videos** tab, or an image collection on civitai.com or civitai.red. The counter appears automatically.

## Privacy and Terms of Service

This is strictly a client-side quality-of-life enhancement designed to respect Civitai's Terms of Service. The script only reads information already present in the page and adds a local visual overlay.

- No additional requests to Civitai or its API.
- No automated scrolling, downloading or interaction.
- No external transmission of browsing data.
- Collection IDs and displayed totals are cached locally in your browser.
- No bypass of access restrictions or manipulation of site statistics.

### Disclaimer

**This is an independent, unofficial community project. It is not affiliated with, endorsed, certified, or officially approved by Civitai. Use it at your own risk and always comply with [Civitai's Terms of Service](https://civitai.com/content/tos).**

As an active Civitai user who has invested considerable time creating content and organizing collections containing tens of thousands of images, my sole objective is to improve the browsing experience without negatively impacting Civitai, its users, or anyone's account. Respecting the platform's Terms of Service is a priority.

### Civitai Support response — December 7, 2026

Before promoting the script to the community, I contacted support@civitai.com by email to explain its purpose, provide the GitHub repository for reference, and ask whether its use and distribution were permitted.

Civitai Support replied on the same day and clarified that:

- Civitai does not review or certify third-party scripts or browser extensions and therefore cannot provide official approval for this script.
- Third-party tools are used at the user's own risk.
- If the script is shared, it must be clearly identified as an independent project, not affiliated with or endorsed by Civitai, and must stay within the site's Terms of Service.

This response is not an official authorization or a guarantee of compliance. The project is designed to respect the Terms of Service, and users remain responsible for their use of it.

### Native feature suggestion

My initiative is purely about quality of life (QoL). In my email, I also explicitly invited Civitai to adopt, adapt, or integrate the image progress counter directly into the platform as a native feature.

Civitai Support confirmed in its reply that the idea of a "loaded / total" image counter for galleries and collections had been passed along to its product team as a feature suggestion.

I would be delighted to see this functionality become part of Civitai itself, making the userscript unnecessary. There is currently no commitment from Civitai to implement it.

## Moving the counter

The counter starts 120 px from the top and 180 px from the left. Drag its **Gallery Tracker** title to move it. Its position is saved locally in your browser and restored after a page refresh. Double-click the title to reset to the default position.

## Creator gallery compatibility

Both `/user/<username>/images` and `/user/<username>/videos` are supported. The script reads the total from the corresponding profile tab and counts unique loaded media cards. Switching between Images and Videos resets the count; progress is never combined across tabs. Video cards are counted even when represented by a thumbnail rather than a playing video.

## Collection compatibility

Civitai displays the total number of images on collection cards, but not on the individual collection page. The script therefore remembers the totals of image collections encountered while browsing.

| How you open a collection | Image counter | Progress bar and percentage |
| --- | --- | --- |
| From a creator's **Collections** tab | Yes | Yes |
| From Civitai's internal collection search results | Yes | Yes |
| From a direct link to a previously encountered collection | Yes | Yes, if the cached total is still available |
| From a direct link to an unknown collection | Yes | Not until its total has been learned |

If you open a collection directly and the total is unavailable:

1. Visit the collection creator's **Collections** tab, or find the collection using Civitai's internal search.
2. Make sure the relevant collection card is loaded on the page.
3. Return to the collection. The progress bar and percentage will appear automatically once the total has been saved.

Totals are stored locally for up to 30 days, separately on civitai.com and civitai.red. They are refreshed when the collection card is encountered again, subject to the cache refresh interval. Abbreviated counts such as `2.8K` are displayed as approximate totals (`~2,800`). Cached totals may differ from the current or filtered image count. Collection support remains limited to image collections.

No additional network or API requests are made to retrieve collection totals.

## Notes

The counter estimates how many unique images or videos have appeared in the page during the current browsing session, not your exact scroll position. Preloaded images and active filters can affect the estimate. A page refresh resets the count, and future Civitai interface changes may require an update.

Feedback and bug reports are welcome through [GitHub Issues](https://github.com/Reign-in-blood/Scroll_Image_Counter/issues).

## License

This project is released under the [MIT License](LICENSE). You are free to use, modify, and redistribute the code, including for commercial purposes, provided that the copyright and license notices are retained as required by the license.

The license applies to this project's code and does not grant permission to bypass Civitai's Terms of Service or imply any affiliation with or endorsement by Civitai.
