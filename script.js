
const API_URL = '/api/bookmarks';

const bookmarkForm = document.getElementById('bookmarkForm');
const titleInput = document.getElementById('title');
const urlInput = document.getElementById('url');
const bookmarkList = document.getElementById('bookmarkList');
const emptyState = document.getElementById('emptyState');
const bookmarkCount = document.getElementById('bookmarkCount');
const message = document.getElementById('message');
const addButton = document.getElementById('addButton');

// Display messages
function showMessage(text, type) {
    message.textContent = text;
    message.className = type;
}

// Fetch and display bookmarks
async function loadBookmarks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Could not load bookmarks');
        }

        const bookmarks = await response.json();

        renderBookmarks(bookmarks);

    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// Create bookmark cards
function renderBookmarks(bookmarks) {
    bookmarkList.replaceChildren();

    bookmarkCount.textContent = bookmarks.length;

    emptyState.style.display =
        bookmarks.length === 0 ? 'block' : 'none';

    bookmarks.forEach(bookmark => {
        const card = document.createElement('article');
        card.className = 'bookmark-card';

        const top = document.createElement('div');
        top.className = 'card-top';

        const details = document.createElement('div');

        const title = document.createElement('h3');
        title.className = 'bookmark-title';
        title.textContent = bookmark.title;

        const link = document.createElement('a');
        link.className = 'bookmark-link';
        link.textContent = bookmark.url;
        link.href = bookmark.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        details.append(title, link);
        top.append(details);

        const actions = document.createElement('div');
        actions.className = 'card-actions';

        // Favorite checkbox
        const favoriteLabel = document.createElement('label');
        favoriteLabel.className = 'favorite-label';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = bookmark.favorite;

        checkbox.addEventListener('change', () => {
            toggleFavorite(bookmark.id);
        });

        const favoriteText = document.createElement('span');
        favoriteText.textContent = 'Favorite';

        favoriteLabel.append(checkbox, favoriteText);

        // Delete button
        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-button';
        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', () => {
            deleteBookmark(bookmark.id);
        });

        actions.append(favoriteLabel, deleteButton);

        card.append(top, actions);
        bookmarkList.appendChild(card);
    });
}

// Add a new bookmark
bookmarkForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    let url = urlInput.value.trim();

    if (!title || !url) {
        showMessage('Please enter both title and URL.', 'error');
        return;
    }

    // Add HTTPS if the user omits the protocol
    if (!/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
    }

    try {
        const parsedUrl = new URL(url);

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            throw new Error('Only HTTP and HTTPS links are allowed.');
        }
    } catch {
        showMessage('Please enter a valid website URL.', 'error');
        return;
    }

    addButton.disabled = true;
    addButton.textContent = 'Adding...';

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, url })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not add bookmark.');
        }

        bookmarkForm.reset();

        showMessage('Bookmark added successfully!', 'success');

        await loadBookmarks();

    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        addButton.disabled = false;
        addButton.textContent = '+ Add Bookmark';
    }
});

// Delete a bookmark
async function deleteBookmark(id) {
    const confirmed = confirm('Are you sure you want to delete this bookmark?');

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not delete bookmark.');
        }

        showMessage('Bookmark deleted successfully!', 'success');

        await loadBookmarks();

    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// Toggle favorite status
async function toggleFavorite(id) {
    try {
        const response = await fetch(`${API_URL}/${id}/favorite`, {
            method: 'PATCH'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not update favorite.');
        }

        showMessage('Favorite status updated!', 'success');

        await loadBookmarks();

    } catch (error) {
        showMessage(error.message, 'error');
        await loadBookmarks();
    }
}

// Load bookmarks when the page opens
loadBookmarks();
