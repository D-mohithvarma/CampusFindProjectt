
const token = sessionStorage.getItem('campusToken');

let user = {};

try {
    user = JSON.parse(sessionStorage.getItem('campusUser') || '{}');
} catch (error) {
    user = {};
}

if (!token || user.role !== 'admin') {
    window.location.replace('login.html');
}

const headers = {
    'Authorization': `Bearer ${token}`
};

let allItems = [];

const message = document.getElementById('message');

function showMessage(text) {
    message.textContent = text;
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

async function api(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...headers,
            ...(options.body ? {
                'Content-Type': 'application/json'
            } : {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Request failed.');
    }

    return data;
}

async function loadStats() {
    try {
        const data = await api('/api/admin/stats');

        document.getElementById('totalItems').textContent = data.totalItems;
        document.getElementById('lostItems').textContent = data.lostItems;
        document.getElementById('foundItems').textContent = data.foundItems;
        document.getElementById('activeItems').textContent = data.activeItems;
        document.getElementById('claimedItems').textContent = data.claimedItems;
        document.getElementById('returnedItems').textContent = data.returnedItems;
        document.getElementById('totalUsers').textContent = data.totalUsers;

    } catch (error) {
        showMessage(error.message);
    }
}

async function loadItems() {
    const table = document.getElementById('itemsTable');

    try {
        allItems = await api('/api/admin/items');
        displayItems(allItems);

    } catch (error) {
        table.innerHTML = `<tr><td colspan="6">${escapeHTML(error.message)}</td></tr>`;
    }
}

function displayItems(items) {
    const table = document.getElementById('itemsTable');

    if (!items.length) {
        table.innerHTML = '<tr><td colspan="6">No reports found.</td></tr>';
        return;
    }

    table.innerHTML = items.map(item => `
        <tr>
            <td>${escapeHTML(item.itemName)}</td>
            <td>${escapeHTML(item.type)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${escapeHTML(item.location)}</td>
            <td>
                <select class="status-select" data-status-id="${item._id}">
                    <option value="Active" ${item.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Claimed" ${item.status === 'Claimed' ? 'selected' : ''}>Claimed</option>
                    <option value="Returned" ${item.status === 'Returned' ? 'selected' : ''}>Returned</option>
                </select>
            </td>
            <td>
                <button class="delete-button" data-delete-id="${item._id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

async function loadStudents() {
    const table = document.getElementById('studentsTable');

    try {
        const students = await api('/api/admin/students');

        if (!students.length) {
            table.innerHTML = '<tr><td colspan="3">No students registered.</td></tr>';
            return;
        }

        table.innerHTML = students.map(student => `
            <tr>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${new Date(student.createdAt).toLocaleDateString()}</td>
            </tr>
        `).join('');

    } catch (error) {
        table.innerHTML = `<tr><td colspan="3">${escapeHTML(error.message)}</td></tr>`;
    }
}

document.getElementById('itemSearch').addEventListener('input', event => {
    const query = event.target.value.toLowerCase();

    const filtered = allItems.filter(item =>
        [item.itemName, item.category, item.location, item.type]
            .some(value => String(value || '').toLowerCase().includes(query))
    );

    displayItems(filtered);
});

document.addEventListener('change', async event => {
    const select = event.target.closest('[data-status-id]');

    if (!select) return;

    try {
        await api(`/api/admin/items/${select.dataset.statusId}`, {
            method: 'PATCH',
            body: JSON.stringify({
                status: select.value
            })
        });

        showMessage('Item status updated successfully.');

        await loadStats();
        await loadItems();

    } catch (error) {
        showMessage(error.message);
        await loadItems();
    }
});

document.addEventListener('click', async event => {
    const button = event.target.closest('[data-delete-id]');

    if (!button) return;

    if (!confirm('Are you sure you want to delete this item report?')) {
        return;
    }

    try {
        await api(`/api/admin/items/${button.dataset.deleteId}`, {
            method: 'DELETE'
        });

        showMessage('Item report deleted successfully.');

        await loadStats();
        await loadItems();

    } catch (error) {
        showMessage(error.message);
    }
});

document.getElementById('refreshItems').addEventListener('click', loadItems);
document.getElementById('refreshStudents').addEventListener('click', loadStudents);

document.getElementById('logoutButton').addEventListener('click', () => {
    sessionStorage.removeItem('campusToken');
    sessionStorage.removeItem('campusUser');
    window.location.replace('login.html');
});

document.getElementById('welcomeText').textContent =
    `Welcome, ${user.name || 'Administrator'}!`;

async function startDashboard() {
    await Promise.all([
        loadStats(),
        loadItems(),
        loadStudents()
    ]);
}

startDashboard();
