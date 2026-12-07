// ==UserScript==
// @name         Civitai Gallery Tracker
// @namespace    civitai-gallery-tracker
// @version      1.2
// @description  A lightweight gallery progress counter for Civitai.
// @author       Reign-in-blood
// @homepageURL  https://github.com/Reign-in-blood/Scroll_Image_Counter
// @supportURL   https://github.com/Reign-in-blood/Scroll_Image_Counter/issues
// @updateURL    https://raw.githubusercontent.com/Reign-in-blood/Scroll_Image_Counter/master/Scroll_Image_Counter.user.js
// @downloadURL  https://raw.githubusercontent.com/Reign-in-blood/Scroll_Image_Counter/master/Scroll_Image_Counter.user.js
// @match        https://civitai.com/*
// @match        https://civitai.red/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const seen = new Set();
    let currentGallery = '';

    // Read the total directly from the Images tab.
    function getTotalImages() {
        const badges = document.querySelectorAll('[class*="_tabCount"]');

        for (const badge of badges) {
            const tab = badge.closest('a, button, [role="tab"]');

            if (tab && /^images\s*\d/i.test(tab.textContent.trim())) {
                return Number(badge.textContent.replace(/\D/g, ''));
            }
        }

        return null;
    }

    // Floating, non-interactive panel. Adjust bottom/right to reposition it.
    const panel = document.createElement('div');

    panel.style.cssText = `
        position: fixed;
        bottom: 25px;
        right: 25px;
        z-index: 99999;
        background: #161616ee;
        color: white;
        padding: 14px;
        border: 1px solid #444;
        border-radius: 10px;
        font: 14px Arial, sans-serif;
        width: 220px;
        box-shadow: 0 4px 15px #0005;
        pointer-events: none;
        display: none;
    `;

    panel.innerHTML = `
        <div style="font-weight:bold;color:#aaa">
            Gallery Tracker
        </div>

        <div id="cgt-count"
            style="margin:10px 0;font-size:20px;font-weight:bold">
        </div>

        <div style="background:#333;height:8px;border-radius:4px;
                    overflow:hidden">
            <div id="cgt-progress"
                style="background:#228be6;width:0%;height:100%;
                       transition:width 0.3s">
            </div>
        </div>

        <div id="cgt-remaining"
            style="margin-top:8px;color:#aaa;font-size:12px">
        </div>
    `;

    document.body.appendChild(panel);

    const count = panel.querySelector('#cgt-count');
    const progress = panel.querySelector('#cgt-progress');
    const remaining = panel.querySelector('#cgt-remaining');

    function update() {
        // Only show the panel on creator image galleries.
        if (!/^\/user\/[^/]+\/images\/?$/.test(location.pathname)) {
            panel.style.display = 'none';
            return;
        }

        panel.style.display = 'block';

        // Reset when the gallery URL changes.
        const gallery = location.pathname + location.search;

        if (gallery !== currentGallery) {
            seen.clear();
            currentGallery = gallery;
        }

        // Count unique image IDs already present in the page.
        document.querySelectorAll('a[href*="/images/"]')
            .forEach(link => {
                const id = link.pathname.match(
                    /^\/images\/(\d+)\/?$/
                );

                if (id && link.querySelector('img, video')) {
                    seen.add(id[1]);
                }
            });

        const total = getTotalImages();
        const loaded = seen.size;

        if (total > 0) {
            const percent = Math.min(loaded / total * 100, 100);

            count.textContent =
                loaded.toLocaleString('en-US') + ' / ' + total.toLocaleString('en-US');

            progress.style.width = percent + '%';

            remaining.textContent =
                percent.toFixed(1) + '% — ' + Math.max(0, total - loaded).toLocaleString('en-US') + ' remaining';
        } else {
            count.textContent = loaded.toLocaleString('en-US') + ' images';
            progress.style.width = '0%';
            remaining.textContent = 'Total unavailable';
        }
    }

    setInterval(update, 750);
    update();
})();
