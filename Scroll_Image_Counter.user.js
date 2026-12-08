// ==UserScript==
// @name         Civitai Gallery Tracker
// @namespace    civitai-gallery-tracker
// @version      1.6
// @description  A lightweight progress counter for Civitai image and video galleries and image collections.
// @author       Reign-in-blood
// @license      MIT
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

    // Read the total from the matching creator tab, never from another media tab.
    function getTotalMedia(mediaTab) {
        const badges = document.querySelectorAll('[class*="_tabCount"]');

        for (const badge of badges) {
            const tab = badge.closest('a, button, [role="tab"]');
            if (!tab) continue;

            const label = tab.textContent.trim().toLowerCase();
            const value = badge.textContent.trim();
            if (label === (mediaTab + value).toLowerCase() ||
                label.replace(/\s+/g, '') === (mediaTab + value).toLowerCase().replace(/\s+/g, '')) {
                return parseCollectionCount(value);
            }
        }

        return null;
    }

    // Collection totals are learned from image collection cards already in the DOM.
    const collectionCacheKey = 'cgt-collection-totals-v1';
    const collectionCache = new Map();
    const cacheLifetime = 30 * 24 * 60 * 60 * 1000;

    function parseCollectionCount(text) {
        const value = text.trim().replace(/[\s\u00a0\u202f]/g, '');
        if (/^\d+$/.test(value) || /^\d{1,3}([,.]\d{3})+$/.test(value)) {
            const total = Number(value.replace(/[,.]/g, ''));
            return Number.isSafeInteger(total) ? { total, approximate: false } : null;
        }
        const abbreviated = value.match(/^(\d+(?:[.,]\d+)?)([kmb])$/i);
        if (!abbreviated) return null;
        const multiplier = { k: 1000, m: 1000000, b: 1000000000 };
        const total = Math.round(Number(abbreviated[1].replace(',', '.')) *
            multiplier[abbreviated[2].toLowerCase()]);
        return Number.isSafeInteger(total) ? { total, approximate: true } : null;
    }

    function readCollectionCache() {
        try {
            const saved = JSON.parse(localStorage.getItem(collectionCacheKey) || '{}');
            for (const [id, entry] of Object.entries(saved || {})) {
                if (/^\d+$/.test(id) && entry &&
                    Number.isSafeInteger(entry.total) && entry.total >= 0 &&
                    Number.isFinite(entry.updatedAt) &&
                    Date.now() - entry.updatedAt < cacheLifetime &&
                    (!collectionCache.has(id) || collectionCache.get(id).updatedAt < entry.updatedAt)) {
                    collectionCache.set(id, entry);
                }
            }
        } catch {
            // In-memory counting remains available if local storage is blocked.
        }
    }

    readCollectionCache();
    window.addEventListener('storage', event => {
        if (event.key === collectionCacheKey) readCollectionCache();
    });

    function learnCollectionTotals() {
        const cards = document.querySelectorAll('a[href*="/collections/"]');
        const now = Date.now();
        let changed = false;
        for (const card of cards) {
            const id = card.pathname.match(/^\/collections\/(\d+)\/?$/)?.[1];
            if (!id) continue;

            // Ignore collections of models, posts or other non-image content.
            const type = card.querySelector('[class*="_infoChip"]');
            if (type?.textContent.trim().toLowerCase() !== 'images') continue;

            // The grid icon identifies the item count, not the contributor count.
            const icon = card.querySelector('svg.tabler-icon-layout-grid');
            const label = icon?.parentElement?.querySelector('p');
            if (!label) continue;
            const parsed = parseCollectionCount(label.textContent);
            if (!parsed) continue;

            const previous = collectionCache.get(id);
            if (!previous || previous.total !== parsed.total ||
                previous.approximate !== parsed.approximate ||
                now - previous.updatedAt > 60 * 60 * 1000) {
                collectionCache.set(id, { ...parsed, updatedAt: now });
                changed = true;
            }
        }
        if (changed) {
            // Merge entries from other tabs before saving and cap storage size.
            readCollectionCache();
            const entries = [...collectionCache.entries()]
                .filter(([, entry]) => now - entry.updatedAt < cacheLifetime)
                .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
                .slice(0, 1000);
            collectionCache.clear();
            for (const [id, entry] of entries) collectionCache.set(id, entry);
            try {
                localStorage.setItem(collectionCacheKey, JSON.stringify(Object.fromEntries(entries)));
            } catch {
                // Keep the learned totals in memory for the current page.
            }
        }
    }

    function getCollectionTotal(id) {
        const entry = collectionCache.get(id);
        return entry && Date.now() - entry.updatedAt < cacheLifetime ? entry : null;
    }

    // Floating panel with a draggable title bar.
    const panel = document.createElement('div');

    panel.style.cssText = `
        position: fixed;
        top: 120px;
        left: 180px;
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
        <div id="cgt-drag" title="Drag to move; double-click to reset"
            style="font-weight:bold;color:#aaa;pointer-events:auto;cursor:grab;user-select:none;touch-action:none">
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

    // Position preferences are stored locally, separately on each domain.
    const defaultPosition = { top: 120, left: 180 };
    const positionKey = 'cgt-panel-position-v1';
    const handle = panel.querySelector('#cgt-drag');
    let position = { ...defaultPosition };
    let drag = null;

    try {
        const saved = JSON.parse(localStorage.getItem(positionKey));
        if (saved && Number.isFinite(saved.top) && Number.isFinite(saved.left)) {
            position = { top: saved.top, left: saved.left };
        }
    } catch {
        // The script still works if browser storage is unavailable.
    }

    function placePanel(top, left) {
        const visible = panel.style.display !== 'none';
        const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
        const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);

        position = {
            top: Math.max(0, visible ? Math.min(top, maxTop) : top),
            left: Math.max(0, visible ? Math.min(left, maxLeft) : left)
        };
        panel.style.top = position.top + 'px';
        panel.style.left = position.left + 'px';
    }

    function savePosition() {
        try {
            localStorage.setItem(positionKey, JSON.stringify(position));
        } catch {
            // Moving the panel remains possible without persistent storage.
        }
    }

    placePanel(position.top, position.left);

    handle.addEventListener('pointerdown', event => {
        if (event.button !== 0 || drag) return;
        const rect = panel.getBoundingClientRect();
        drag = {
            id: event.pointerId,
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
        handle.setPointerCapture(event.pointerId);
        handle.style.cursor = 'grabbing';
        event.preventDefault();
    });

    handle.addEventListener('pointermove', event => {
        if (!drag || drag.id !== event.pointerId) return;
        placePanel(event.clientY - drag.y, event.clientX - drag.x);
    });

    function stopDrag(event) {
        if (!drag || drag.id !== event.pointerId) return;
        drag = null;
        handle.style.cursor = 'grab';
        savePosition();
    }

    handle.addEventListener('pointerup', stopDrag);
    handle.addEventListener('pointercancel', stopDrag);
    handle.addEventListener('lostpointercapture', stopDrag);

    handle.addEventListener('dblclick', () => {
        placePanel(defaultPosition.top, defaultPosition.left);
        savePosition();
    });

    window.addEventListener('resize', () => {
        placePanel(position.top, position.left);
    });

    function update() {
        // Support both creator media tabs and individual collection pages.
        const mediaTab = location.pathname.match(/^\/user\/[^/]+\/(images|videos)\/?$/)?.[1];
        const isCreatorGallery = Boolean(mediaTab);
        const isVideoGallery = mediaTab === 'videos';
        const collectionId = location.pathname.match(/^\/collections\/(\d+)\/?$/)?.[1];
        const isCollection = Boolean(collectionId);

        // Learn from collection cards on listing pages before hiding the counter.
        if (!isCreatorGallery && !isCollection) learnCollectionTotals();

        if (!isCreatorGallery && !isCollection) {
            panel.style.display = 'none';
            return;
        }

        // Reset when the gallery URL changes.
        const gallery = location.pathname + location.search;

        if (gallery !== currentGallery) {
            seen.clear();
            currentGallery = gallery;
        }

        // Both creator tabs use the same media cards and /images/ detail links.
        // Count unique media IDs, including video cards shown as image thumbnails.
        document.querySelectorAll('a[href*="/images/"]')
            .forEach(link => {
                const id = link.pathname.match(
                    /^\/images\/(\d+)\/?$/
                );

                if (id && link.querySelector('img, video')) {
                    seen.add(id[1]);
                }
            });

        const loaded = seen.size;

        // Collections can contain models or articles instead of images.
        // Show the panel only once image cards have been detected.
        if (isCollection && loaded === 0) {
            panel.style.display = 'none';
            return;
        }

        panel.style.display = 'block';
        placePanel(position.top, position.left);

        // Collection totals come from previously viewed collection cards.
        const cached = isCollection ? getCollectionTotal(collectionId) : null;
        const totalInfo = isCreatorGallery ? getTotalMedia(mediaTab) : cached;
        const total = totalInfo?.total;
        const approximatePrefix = totalInfo?.approximate ? '~' : '';
        count.title = cached ? 'Total from a previously viewed collection card; may be outdated.' : '';

        if (total > 0) {
            const percent = Math.min(loaded / total * 100, 100);

            count.textContent =
                loaded.toLocaleString('en-US') + ' / ' + approximatePrefix + total.toLocaleString('en-US');

            progress.style.width = percent + '%';

            remaining.textContent =
                loaded > total && isCollection
                    ? 'Cached total exceeded — revisit collection list'
                    : approximatePrefix + percent.toFixed(1) + '% — ' + Math.max(0, total - loaded).toLocaleString('en-US') + (isVideoGallery ? ' videos remaining' : ' remaining');
        } else {
            count.textContent = loaded.toLocaleString('en-US') + (isVideoGallery ? ' videos' : ' images');
            progress.style.width = '0%';
            remaining.textContent = isCollection ? 'Visit collection list to learn total' : 'Total unavailable';
        }
    }

    setInterval(update, 750);
    update();
})();
