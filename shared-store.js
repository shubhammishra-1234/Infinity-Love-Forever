/**
 * shared-store.js
 * Shared cart & wishlist state for ∞ Infinity Love Forever
 * Uses localStorage so data persists across all pages.
 */
(function () {
    'use strict';

    const CART_KEY = 'ilf_cart';
    const WISH_KEY = 'ilf_wishlist';
    const PROFILE_KEY = 'ilf_profile';
    const PRODUCT_PAGE = 'Jewelry Product Page - ADIMOLA Cluster Pearl and Kundan Necklace.html';

    // ── STORAGE HELPERS ──
    function loadCart() {
        try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
    }
    function saveCart(cart) {
        try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
    }
    function loadWishlist() {
        try { return new Set(JSON.parse(localStorage.getItem(WISH_KEY)) || []); } catch (e) { return new Set(); }
    }
    function saveWishlist(set) {
        try { localStorage.setItem(WISH_KEY, JSON.stringify([...set])); } catch (e) {}
    }

    // ── DOM TARGETS (set per-page) ──
    let _cartItemsId = null;
    let _cartFooterId = null;
    let _cartTotalId = null;
    let _cartCountId = null;

    // ── PUBLIC API ──
    const STORE = {
        /** Call once per page to wire up the cart drawer */
        setCartContainer: function (itemsId, footerId, totalId, countId) {
            _cartItemsId = itemsId;
            _cartFooterId = footerId;
            _cartTotalId = totalId;
            _cartCountId = countId;
        },

        addToCart: function (item) {
            // item: { id, name, price, qty, color? }
            const cart = loadCart();
            const key = item.id + (item.color ? '_' + item.color : '');
            const existing = cart.find(c => c.key === key);
            if (existing) {
                existing.qty = Math.min(10, existing.qty + (item.qty || 1));
            } else {
                cart.push({ key, id: item.id, name: item.name, price: item.price, qty: item.qty || 1, color: item.color || '' });
            }
            saveCart(cart);
        },

        removeFromCart: function (key) {
            const cart = loadCart().filter(c => c.key !== key);
            saveCart(cart);
        },

        changeQty: function (key, delta) {
            const cart = loadCart();
            const item = cart.find(c => c.key === key);
            if (item) {
                item.qty = Math.max(1, Math.min(10, item.qty + delta));
            }
            saveCart(cart);
        },

        clearCart: function () {
            saveCart([]);
        },

        getCart: function () { return loadCart(); },

        getCartCount: function () {
            return loadCart().reduce((s, c) => s + c.qty, 0);
        },

        getCartTotal: function () {
            return loadCart().reduce((s, c) => s + c.price * c.qty, 0);
        },

        toggleWishlist: function (id) {
            const w = loadWishlist();
            if (w.has(id)) { w.delete(id); } else { w.add(id); }
            saveWishlist(w);
            return w.has(id);
        },

        isWishlisted: function (id) { return loadWishlist().has(String(id)); },

        getWishlist: function () { return [...loadWishlist()]; },

        getWishlistCount: function () { return loadWishlist().size; },

        getProfile: function () {
            try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null; } catch (e) { return null; }
        },

        saveProfile: function (profile) {
            try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (e) {}
        },

        logout: function () {
            try { localStorage.removeItem(PROFILE_KEY); } catch (e) {}
        },

        getProductPageUrl: function (id) {
            return PRODUCT_PAGE + (id != null ? '?id=' + encodeURIComponent(String(id)) : '');
        },

        /** Renders cart items into the page's drawer */
        renderCartDrawer: function () {
            if (!_cartItemsId) return;
            const cart = loadCart();
            const itemsEl = document.getElementById(_cartItemsId);
            const footerEl = document.getElementById(_cartFooterId);
            const totalEl = document.getElementById(_cartTotalId);
            const countEl = document.getElementById(_cartCountId);

            const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
            const count = cart.reduce((s, c) => s + c.qty, 0);

            if (countEl) countEl.textContent = count;
            if (totalEl) totalEl.textContent = '₹' + total.toLocaleString('en-IN');

            if (!itemsEl) return;

            if (cart.length === 0) {
                itemsEl.innerHTML = `
                    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#8B8B8B;padding:40px 0;">
                        <i class="ri-shopping-bag-line" style="font-size:52px;opacity:0.25;"></i>
                        <p style="font-size:15px;">Your bag is empty</p>
                        <a href="collection.html" style="padding:12px 28px;background:#3D0F1E;color:#C8A96B;font-family:Jost,sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;text-decoration:none;transition:background 0.2s;" onmouseover="this.style.background='#5a1529'" onmouseout="this.style.background='#3D0F1E'">Shop Now</a>
                    </div>`;
                if (footerEl) footerEl.style.display = 'none';
            } else {
                itemsEl.innerHTML = cart.map(item => `
                    <div style="display:flex;gap:14px;align-items:flex-start;padding:14px 0;border-bottom:1px solid #EAE4DD;">
                        <div style="width:70px;height:80px;background:#F5F1EC;flex-shrink:0;display:flex;align-items:center;justify-content:center;border-radius:2px;">
                            <img src="https://assets-persist.lovart.ai/img/9743c9c5b5ce47e8b839bddaac439dd6/8acd979b4f4a1363be900d27312c08459ffa6b89.png" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;">
                        </div>
                        <div style="flex:1;min-width:0;">
                            <p style="font-family:'Cormorant Garamond',serif;font-size:15px;color:#3D0F1E;margin-bottom:4px;line-height:1.3;">${item.name}</p>
                            ${item.color ? `<p style="font-size:12px;color:#8B8B8B;margin-bottom:6px;">${item.color}</p>` : ''}
                            <p style="font-size:13px;color:#8B8B8B;margin-bottom:8px;">₹${item.price.toLocaleString('en-IN')}</p>
                            <div style="display:flex;align-items:center;gap:10px;">
                                <button onclick="_STORE_changeQty('${item.key}',-1)" style="width:26px;height:26px;border:1px solid #EAE4DD;background:none;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;border-radius:2px;">−</button>
                                <span style="font-size:14px;font-weight:600;">${item.qty}</span>
                                <button onclick="_STORE_changeQty('${item.key}',1)" style="width:26px;height:26px;border:1px solid #EAE4DD;background:none;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;border-radius:2px;">+</button>
                            </div>
                        </div>
                        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
                            <p style="font-family:'Cormorant Garamond',serif;font-size:16px;font-weight:700;color:#3D0F1E;">₹${(item.price * item.qty).toLocaleString('en-IN')}</p>
                            <button onclick="_STORE_removeFromCart('${item.key}')" style="background:none;border:none;color:#8B8B8B;cursor:pointer;font-size:18px;transition:color 0.2s;" title="Remove"><i class="ri-delete-bin-line"></i></button>
                        </div>
                    </div>
                `).join('');
                if (footerEl) footerEl.style.display = 'block';
            }
        }
    };

    // ── GLOBAL HELPERS (called from inline HTML onclick) ──
    window._STORE_removeFromCart = function (key) {
        STORE.removeFromCart(key);
        STORE.renderCartDrawer();
        // update badge if function exists
        if (typeof updateNavBadges === 'function') updateNavBadges();
    };
    window._STORE_changeQty = function (key, delta) {
        STORE.changeQty(key, delta);
        STORE.renderCartDrawer();
        if (typeof updateNavBadges === 'function') updateNavBadges();
    };

    window.STORE = STORE;
})();
