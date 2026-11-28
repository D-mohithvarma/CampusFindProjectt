
const API_URL = '/api/items';

// Store all items
window.allItems = [];


// HTML safety helper
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}


// Format date
function formatDate(date) {
    if (!date) return 'Date not available';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
        return 'Date not available';
    }

    return parsed.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}


// Load items from MongoDB
async function loadItems() {
    const container = document.getElementById('itemsContainer');

    try {
        container.innerHTML =
            '<p class="loading">Loading reported items...</p>';

        const response = await fetch(`${API_URL}/all`);

        if (!response.ok) {
            throw new Error('Unable to load items');
        }

        const items = await response.json();

        window.allItems = items;

        updateStatistics(items);

        filterItems();

    } catch (error) {
        console.error('Loading error:', error);

        container.innerHTML = `
            <div class="empty-state">
                <h3>Unable to load items</h3>
                <p>Please check your server connection.</p>

                <button class="search-button" onclick="loadItems()">
                    Try Again
                </button>
            </div>
        `;
    }
}


// Update homepage statistics
function updateStatistics(items) {

    const lost = items.filter(
        item => item.type === 'Lost'
    ).length;

    const found = items.filter(
        item => item.type === 'Found'
    ).length;

    document.getElementById('totalCount').textContent =
        items.length;

    document.getElementById('lostCount').textContent =
        lost;

    document.getElementById('foundCount').textContent =
        found;
}


// Display item cards
function displayItems(items) {

    const container = document.getElementById('itemsContainer');

    if (items.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No items found!</h3>
                <p>Try changing your search or filter.</p>
            </div>
        `;

        return;
    }

    container.innerHTML = items.map(item => {

        const isLost = item.type === 'Lost';

        const status = item.status || 'Active';

        const category = item.category || 'Other';

        return `
            <article class="item-card">

                <div class="item-top">

                    <span class="item-emoji">
                        ${isLost ? '🔎' : '🎁'}
                    </span>

                    <span class="item-badge ${isLost ? 'badge-lost' : 'badge-found'}">
                        ${escapeHTML(item.type)}
                    </span>

                </div>

                <h3>${escapeHTML(item.itemName)}</h3>

                <p class="item-description">
                    ${escapeHTML(item.description)}
                </p>

                <div class="item-details">

                    <span>
                        📂 Category: ${escapeHTML(category)}
                    </span>

                    <span>
                        📍 ${escapeHTML(item.location)}
                    </span>

                    <span>
                        📅 ${formatDate(item.date)}
                    </span>

                    <span>
                        👤 ${escapeHTML(item.studentName)}
                    </span>

                    <span>
                        📌 Status: ${escapeHTML(status)}
                    </span>

                    <span>
                        ✉️
                        <a class="contact-link"
                           href="mailto:${encodeURIComponent(item.contactEmail || '')}">
                            ${escapeHTML(item.contactEmail)}
                        </a>
                    </span>

                </div>

            </article>
        `;

    }).join('');
}


// Search and filter items
function filterItems() {

    const items = window.allItems || [];

    const search = document.getElementById('searchInput')
        .value.trim().toLowerCase();

    const type = document.getElementById('filterType').value;

    const category =
        document.getElementById('filterCategory')?.value || 'All';

    const filteredItems = items.filter(item => {

        const matchesSearch =
            (item.itemName || '').toLowerCase().includes(search) ||
            (item.location || '').toLowerCase().includes(search) ||
            (item.description || '').toLowerCase().includes(search) ||
            (item.category || '').toLowerCase().includes(search);

        const matchesType =
            type === 'All' || item.type === type;

        const matchesCategory =
            category === 'All' || item.category === category;

        return matchesSearch && matchesType && matchesCategory;
    });

    displayItems(filteredItems);
}


// Report form submission
document.getElementById('reportForm')
    .addEventListener('submit', async function(event) {

        event.preventDefault();

        const form = this;

        const button = document.getElementById('submitButton');

        const message = document.getElementById('formMessage');

        // Get login token
        const token = sessionStorage.getItem('campusToken');

        if (!token) {

            message.textContent =
                'Please login before submitting a report.';

            message.className =
                'form-message error-message';

            return;
        }

        const formData = new FormData(form);

        const itemData = Object.fromEntries(formData.entries());

        button.disabled = true;

        button.textContent = 'Submitting...';

        message.textContent = '';

        message.className = 'form-message';

        try {

            const response = await fetch(`${API_URL}/report`, {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },

                body: JSON.stringify(itemData)

            });

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.error ||
                    result.message ||
                    'Report failed'
                );

            }

            message.textContent =
                'Success! Your item has been reported.';

            message.className =
                'form-message success-message';

            form.reset();

            setDefaultDate();

            await loadItems();

            document.getElementById('items').scrollIntoView({
                behavior: 'smooth'
            });

        } catch (error) {

            console.error('Submission error:', error);

            message.textContent = error.message;

            message.className =
                'form-message error-message';

        } finally {

            button.disabled = false;

            button.textContent = 'Submit Report →';

        }

    });


// Set today's date
function setDefaultDate() {

    const today = new Date();

    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split('T')[0];

    document.getElementById('date').value = localDate;
}


// Search button
document.getElementById('searchButton')
    .addEventListener('click', filterItems);


// Search while typing
document.getElementById('searchInput')
    .addEventListener('input', filterItems);


// Filter by type
document.getElementById('filterType')
    .addEventListener('change', filterItems);


// Filter by category
const categoryFilter =
    document.getElementById('filterCategory');

if (categoryFilter) {

    categoryFilter.addEventListener(
        'change',
        filterItems
    );

}


// Initial loading
setDefaultDate();

loadItems();


// Glass card spotlight effect
document.addEventListener('pointermove', (event) => {

    const card = event.target.closest &&
        event.target.closest('.item-card');

    if (!card) return;

    const rect = card.getBoundingClientRect();

    card.style.setProperty(
        '--mx',
        (event.clientX - rect.left) + 'px'
    );

    card.style.setProperty(
        '--my',
        (event.clientY - rect.top) + 'px'
    );

});

// LIQUID GLASS NAVIGATION
document.addEventListener("DOMContentLoaded", function () {
    const nav = document.querySelector(".liquid-nav");

    if (!nav) return;

    const indicator = nav.querySelector(".liquid-indicator");
    const links = nav.querySelectorAll(".nav-link[href^='#']");

    function moveIndicator(link) {
        if (!link || !indicator) return;

        const navRect = nav.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();

        indicator.style.left = (linkRect.left - navRect.left) + "px";
        indicator.style.width = linkRect.width + "px";
        indicator.style.opacity = "1";

        links.forEach(function (item) {
            item.classList.toggle("active", item === link);
        });
    }

    links.forEach(function (link) {
        link.addEventListener("click", function () {
            moveIndicator(link);
        });
    });

    const initialLink =
        nav.querySelector(".nav-link.active") || links[0];

    moveIndicator(initialLink);

    window.addEventListener("resize", function () {
        const activeLink = nav.querySelector(".nav-link.active") || links[0];
        moveIndicator(activeLink);
    });
});
