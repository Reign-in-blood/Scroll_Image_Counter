// ==UserScript==
// @name         Civitai Gallery Tracker
// @namespace    civitai-gallery-tracker
// @version      1.4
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

    // Read the total directly from the creator's Images tab.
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
        // Support creator galleries and individual collection pages.
        const isCreatorGallery = /^\/user\/[^/]+\/images\/?$/.test(location.pathname);
        const isCollection = /^\/collections\/\d+\/?$/.test(location.pathname);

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

        const loaded = seen.size;

        // Collections can contain models or articles instead of images.
        // Show the panel only once image cards have been detected.
        if (isCollection && loaded === 0) {
            panel.style.display = 'none';
            return;
        }

        panel.style.display = 'block';
        placePanel(position.top, position.left);

        // Collection pages do not expose a verified total in their header.
        const total = isCreatorGallery ? getTotalImages() : null;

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
            remaining.textContent = isCollection ? 'Collection total unavailable' : 'Total unavailable';
        }
    }

    setInterval(update, 750);
    update();
})();
