
const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

let bookmarks = [];
let nextId = 1;

app.get('/api/bookmarks', (req, res) => {
    res.json(bookmarks);
});

app.post('/api/bookmarks', (req, res) => {
    const { title, url } = req.body;

    if (!title || !url) {
        return res.status(400).json({
            message: 'Title and URL are required'
        });
    }

    try {
        const parsedUrl = new URL(url);

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                message: 'Invalid URL'
            });
        }
    } catch {
        return res.status(400).json({
            message: 'Invalid URL'
        });
    }

    const bookmark = {
        id: nextId++,
        title: title.trim(),
        url: url.trim(),
        favorite: false
    };

    bookmarks.push(bookmark);

    res.status(201).json({
        message: 'Bookmark added successfully',
        bookmark
    });
});

app.delete('/api/bookmarks/:id', (req, res) => {
    const id = Number(req.params.id);

    const index = bookmarks.findIndex(
        item => item.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: 'Bookmark not found'
        });
    }

    bookmarks.splice(index, 1);

    res.json({
        message: 'Bookmark deleted successfully'
    });
});

app.patch('/api/bookmarks/:id/favorite', (req, res) => {
    const id = Number(req.params.id);

    const bookmark = bookmarks.find(
        item => item.id === id
    );

    if (!bookmark) {
        return res.status(404).json({
            message: 'Bookmark not found'
        });
    }

    bookmark.favorite = !bookmark.favorite;

    res.json({
        message: 'Favorite status updated',
        bookmark
    });
});

app.listen(PORT, () => {
    console.log(`Bookmark Saver running at http://localhost:${PORT}`);
});
