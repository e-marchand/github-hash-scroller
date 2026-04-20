# GitHub Hash Scroller

## Why this extension?
When using anchor links (like `#some-heading`) in GitHub, the browser's native scrolling behavior often fails. This happens in two common scenarios:

When you create a manual table of contents in a standard issue (e.g., `[1. Overview](#1.-overview)`), clicking the link often does nothing. This is because the browser expects an exact `id` match, but GitHub generates dynamic slug IDs that don't always align perfectly with native browser behavior, or the IDs are entirely missing.

**How it works**

This extension automatically listens for hash links, reliably waits for the target heading to appear in the DOM, calculates its position, and smoothly scrolls it to the center of your screen, briefly highlighting it so you know exactly where you landed.
## How to install and test it:
1. Open Chrome and navigate to chrome://extensions/
2. At the top right, turn on "Developer mode".
3. At the top left, click "Load unpacked".
4. Select this folder
5. Refresh your GitHub project issue page.