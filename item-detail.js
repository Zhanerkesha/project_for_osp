
// Item Detail
// Owner: Sara

import './listings-data.js';
import { paintButton } from './favorites.js';
import { db } from './firebase-config.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

(function () {
    'use strict';

    const params = new URLSearchParams(window.location.search);
    const listingId = params.get('id');

    const loading = document.getElementById('itemLoading');
    const error = document.getElementById('itemError');
    const details = document.getElementById('itemDetails');
    let renderedListing = null;

    function t(key, params) {
        return window.EwhaI18n?.t
            ? window.EwhaI18n.t(key, params)
            : key;
    }

    function formatListingType(value) {
        const key = 'itemDetail.type.' + String(value || '').toLowerCase();
        const translated = t(key);
        return translated === key ? formatText(value) : translated;
    }

    function formatCondition(value) {
        if (!value) return t('itemDetail.notSpecified');
        const normalized = String(value).trim();
        const keys = {
            'new': 'itemDetail.condition.new',
            'like new': 'itemDetail.condition.likeNew',
            'good': 'itemDetail.condition.good',
            'fair': 'itemDetail.condition.fair'
        };
        const key = keys[normalized.toLowerCase()];
        if (!key) return normalized;
        const translated = t(key);
        return translated === key ? normalized : translated;
    }

    // Show an error message
    function showError(message) {
        if (loading) loading.hidden = true;
        if (details) details.hidden = true;

        if (error) {
            error.textContent = message;
            error.hidden = false;
        }

        console.error(message);
    }

    function showErrorKey(key) {
        showError(t(key));
    }

    // Make category codes readable
    function formatText(value) {
        if (!value) return t('itemDetail.notSpecified');

        const normalized = String(value).trim();
        const categoryKey = 'cat.' + normalized.toLowerCase().replace(/\s+/g, '_');
        if (window.EwhaI18n && (
            window.EwhaI18n.strings?.[window.EwhaI18n.currentLang()]?.[categoryKey]
        )) {
            return t(categoryKey);
        }

        return normalized
            .replace(/_/g, ' ')
            .replace(/\b\w/g, letter => letter.toUpperCase());
    }

    // Format the price
    function formatPrice(listing) {
        if (listing.isFree || listing.priceUnit === 'free') {
            return t('itemDetail.free');
        }

        const price = Number(listing.price || 0).toLocaleString('ko-KR');

        const units = {
            per_day: t('itemDetail.price.perDay'),
            per_week: t('itemDetail.price.perWeek'),
            per_hour: t('itemDetail.price.perHour'),
            once: ''
        };

        return '₩' + price + (units[listing.priceUnit] || '');
    }

    // Save a listing to recently viewed history
    function saveRecentlyViewed(listing) {
        const HISTORY_KEY = 'ewhaRecentlyViewed';

        const id = listing.listingId || listingId;

        if (!id) return;

        try {
            // Read the existing history
            const history = JSON.parse(
                localStorage.getItem(HISTORY_KEY) || '[]'
            );

            // Create the new history entry
            const entry = {
                id: id,
                viewedAt: Date.now()
            };

            // Remove an older entry for this same listing
            const updatedHistory = Array.isArray(history)
                ? history.filter(item => item.id !== id)
                : [];

            // Add this listing to the beginning of the history
            updatedHistory.unshift(entry);

            // Save the updated history
            localStorage.setItem(
                HISTORY_KEY,
                JSON.stringify(updatedHistory)
            );

        } catch (error) {
            console.error('Could not save viewing history:', error);
        }
    }

    // Display listing information
    function renderListing(listing) {
        renderedListing = listing;
        const title = listing.title || t('itemDetail.untitled');
        const listingId = listing.listingId || params.get('id');

        // Listing title
        document.getElementById('itemTitle').textContent = title;

        // Listing type badge
        const typeBadge = document.getElementById('itemTypeBadge');
        if (typeBadge) {
            typeBadge.textContent = '◇ ' + formatListingType(listing.listingType);
        }

        // Listing type in metadata
        const typeElement = document.getElementById('itemType');
        if (typeElement) {
            typeElement.textContent = formatListingType(listing.listingType);
        }

        // Price
        document.getElementById('itemPrice').textContent =
            formatPrice(listing);

        // Condition
        const conditionElement = document.getElementById('itemCondition');
        if (conditionElement) {
            const condition = String(listing.condition || '').trim();
            conditionElement.hidden = !condition;
            conditionElement.textContent = condition
                ? '✦ ' + formatCondition(condition)
                : '';
        }

        // Category
        document.getElementById('itemCategory').textContent =
            '▤ ' + formatText(listing.category);

        // Course information
        const courseElement = document.getElementById('itemCourse');

        if (courseElement) {
            const courseInfo = [
                listing.courseName,
                listing.courseCode,
                listing.subject
            ].filter(Boolean).join(' / ');

            courseElement.textContent = courseInfo || '';
        }

        // Location
        const locationElement = document.getElementById('itemLocation');

        if (locationElement) {
            locationElement.textContent =
                listing.location || t('itemDetail.locationNotSpecified');
        }

        const postedElement = document.getElementById('itemPosted');
        if (postedElement) {
            const createdAt = Number(listing.createdAt || 0);
            if (createdAt) {
                const diff = Math.max(0, Date.now() - createdAt);
                const minutes = Math.floor(diff / 60000);
                let posted = t('itemDetail.postedJustNow');
                if (minutes >= 60) {
                    const hours = Math.floor(minutes / 60);
                    posted = hours < 24
                        ? t(hours === 1 ? 'itemDetail.postedHour' : 'itemDetail.postedHours', { n: hours })
                        : t(Math.floor(hours / 24) === 1 ? 'itemDetail.postedDay' : 'itemDetail.postedDays', { n: Math.floor(hours / 24) });
                } else if (minutes > 0) {
                    posted = t(minutes === 1 ? 'itemDetail.postedMinute' : 'itemDetail.postedMinutes', { n: minutes });
                }
                postedElement.textContent = posted;
            } else {
                postedElement.textContent = t('itemDetail.postedJustNow');
            }
        }

        // Description
        const descriptionElement =
            document.querySelector('#itemFullDescription p');

        if (descriptionElement) {
            descriptionElement.textContent =
                listing.description || t('itemDetail.noDescription');
        }

        // Seller
        const sellerElement = document.getElementById('itemSeller');

        if (sellerElement) {
            sellerElement.textContent =
                listing.ownerNickname || t('itemDetail.unknownSeller');
        }

        const sellerAvatar = document.getElementById('sellerAvatar');
        if (sellerAvatar) {
            const sellerName = listing.ownerNickname || t('itemDetail.unknownSeller');
            const fallback = sellerName.trim().charAt(0).toUpperCase() || '👤';
            sellerAvatar.textContent = fallback;

            if (listing.sellerPhotoURL) {
                const image = document.createElement('img');
                image.src = listing.sellerPhotoURL;
                image.alt = '';
                image.addEventListener('error', function () {
                    sellerAvatar.textContent = fallback;
                }, { once: true });
                sellerAvatar.replaceChildren(image);
            }
        }

        // The seller card opens the seller's public profile (student.html)
        const sellerCard = document.querySelector('.item-seller');
        if (sellerCard && listing.ownerId) {
            const profileUrl =
                'student.html?id=' + encodeURIComponent(listing.ownerId);

            sellerCard.style.cursor = 'pointer';
            sellerCard.setAttribute('role', 'link');
            sellerCard.setAttribute('tabindex', '0');
            sellerCard.addEventListener('click', function () {
                window.location.href = profileUrl;
            });
            sellerCard.addEventListener('keydown', function (event) {
                if (event.key === 'Enter') window.location.href = profileUrl;
            });
        }

        const breadcrumbs = document.querySelector('.item-breadcrumbs');
        if (breadcrumbs) {
            const category = breadcrumbs.querySelectorAll('a')[1];
            const titleCrumb = breadcrumbs.lastElementChild;
            if (category) {
                category.textContent = formatText(listing.category);
                category.href = 'categories.html';
            }
            if (titleCrumb) titleCrumb.textContent = title;
        }

        // Contact Seller/Provider button
        const contactButton = document.getElementById('contactSellerBtn');

        if (contactButton) {
            contactButton.href =
                'messages.html?listingId=' +
                encodeURIComponent(listingId);
        }

        const favoriteButton = document.getElementById('favoriteItemBtn');
        if (favoriteButton) {
            favoriteButton.dataset.favId = listingId;
            favoriteButton.dataset.favTitle = title;
            favoriteButton.dataset.favPrice = formatPrice(listing);
            favoriteButton.dataset.favImage = listing.imageUrl || 'images/ewha.jpg';
            favoriteButton.dataset.favLink = 'item-detail.html?id=' + encodeURIComponent(listingId);
            favoriteButton.dataset.favLocation = listing.location || '';
            favoriteButton.dataset.favCategory = formatText(listing.category);
            favoriteButton.dataset.favCondition = listing.condition || '';
            favoriteButton.dataset.favType = listing.listingType || '';
            paintButton(favoriteButton);
        }

        // Main image
        const image = document.getElementById('itemImage');

        if (image) {
            image.src = listing.imageUrl || 'images/ewha.jpg';
            image.alt = title;
            image.setAttribute('aria-label', t('itemDetail.imageAlt'));
            image.addEventListener('error', function () {
                if (image.src.endsWith('/images/ewha.jpg')) return;
                image.src = 'images/ewha.jpg';
            }, { once: true });
        }

        // Update page title
        document.title = title + ' - Ewha Market';

        // Show the completed listing
        if (loading) loading.hidden = true;
        if (error) error.hidden = true;
        if (details) details.hidden = false;

        // More than one photo: turn the image into a swipe gallery.
        // This runs after the details are visible so Swiper can measure the width.
        setupGallery(listing, title);
    }

    // Swiper gallery (Swiper 11.2.10, MIT) for listings with 2+ photos.
    // With 0 or 1 photo the page shows the single image as before.
    function setupGallery(listing, title) {
        const urls = Array.isArray(listing.imageUrls)
            ? listing.imageUrls.filter(Boolean)
            : [];
        const gallery = document.getElementById('mainItemImage');
        const slides = document.getElementById('itemSlides');

        if (urls.length < 2 || !gallery || !slides) return;
        if (typeof window.Swiper !== 'function') return; // library did not load
        if (gallery.swiper) return; // already built (e.g. page re-drawn after a language change)

        const total = urls.length;

        // The first slide already holds the cover photo (itemImage)
        const firstImage = document.getElementById('itemImage');
        if (firstImage) firstImage.alt = title + ' (1/' + total + ')';

        // Add a slide for every other photo
        urls.slice(1).forEach(function (url, index) {
            const slide = document.createElement('div');
            slide.className = 'swiper-slide';

            const img = document.createElement('img');
            img.src = url;
            img.alt = title + ' (' + (index + 2) + '/' + total + ')';
            img.loading = 'lazy';
            img.addEventListener('error', function () {
                img.src = 'images/ewha.jpg';
            }, { once: true });

            slide.appendChild(img);
            slides.appendChild(slide);
        });

        // Dots under the photo
        const dots = document.createElement('div');
        dots.className = 'swiper-pagination';

        // Previous / next arrows (labels follow the page language)
        const label = function (key, fallback) {
            return (window.EwhaI18n && window.EwhaI18n.t(key)) || fallback;
        };
        const prevLabel = function () { return label('itemDetail.gallery.prev', 'Previous photo'); };
        const nextLabel = function () { return label('itemDetail.gallery.next', 'Next photo'); };

        const prev = document.createElement('button');
        prev.type = 'button';
        prev.className = 'swiper-button-prev';
        prev.setAttribute('aria-label', prevLabel());

        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'swiper-button-next';
        next.setAttribute('aria-label', nextLabel());

        gallery.appendChild(dots);
        gallery.appendChild(prev);
        gallery.appendChild(next);

        new window.Swiper(gallery, {
            pagination: { el: dots, clickable: true },
            navigation: { prevEl: prev, nextEl: next },
            keyboard: { enabled: true },
            a11y: {
                enabled: true,
                prevSlideMessage: prevLabel(),
                nextSlideMessage: nextLabel()
            },
            observer: true,
            observeParents: true
        });

        // Update the arrow labels when the language is switched
        document.addEventListener('ewha:langchange', function () {
            prev.setAttribute('aria-label', prevLabel());
            next.setAttribute('aria-label', nextLabel());
        });
    }

    document.addEventListener('ewha:langchange', function () {
        if (renderedListing) renderListing(renderedListing);
    });

    // Load listing from the data store
    async function loadListing() {
        if (!listingId) {
            showErrorKey('itemDetail.error.noId');
            return;
        }

        // Check whether the listing store exists
        const store = window.EwhaListings?.store;

        if (!store || typeof store.getListing !== 'function') {
            showErrorKey('itemDetail.error.noStore');
            return;
        }

        try {
            const listing = await store.getListing(listingId);

            if (!listing) {
                showErrorKey('itemDetail.error.notFound');
                return;
            }

            if (listing.ownerId) {
                try {
                    const profileSnapshot = await getDoc(
                        doc(db, 'publicProfiles', listing.ownerId)
                    );
                    if (profileSnapshot.exists()) {
                        listing.sellerPhotoURL = profileSnapshot.data().photoURL || '';
                    }
                } catch (profileError) {
                    console.warn('Could not load seller profile photo:', profileError);
                }
            }

            saveRecentlyViewed(listing);

            renderListing(listing);

        } catch (err) {
            console.error('Error loading listing:', err);
            showErrorKey('itemDetail.error.load');
        }
    }

    loadListing();

})();
