const express = require('express');
const router = express.Router();
const bookService = require('../services/bookService');
const { Book, Copy, sequelize } = require('../models');


// ADD BOOK
router.post('/', async (req, res) => {
    try {
        console.log('📚 Received book data:', req.body);
        
        // Validate required fields
        if (!req.body.title && !req.body.Title) {
            return res.status(400).json({ 
                success: false, 
                error: 'Book title is required' 
            });
        }
        
        if (!req.body.isbn && !req.body.ISBN) {
            return res.status(400).json({ 
                success: false, 
                error: 'ISBN is required' 
            });
        }
        
        if (!req.body.author && !req.body.Author) {
            return res.status(400).json({ 
                success: false, 
                error: 'Author is required' 
            });
        }

        const book = await bookService.addBook(req.body);
        
        console.log('✅ Book created successfully');
        res.status(201).json({ 
            success: true, 
            data: book,
            message: 'Book added successfully' 
        });
    } catch (err) {
        console.error('❌ Error adding book:', err);
        
        if (err.name === 'SequelizeValidationError') {
            const errors = err.errors ? err.errors.map(e => ({
                field: e.path,
                message: e.message
            })) : [];
            
            return res.status(400).json({
                success: false,
                error: 'Validation error',
                details: errors
            });
        }
        
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                success: false,
                error: 'Duplicate ISBN. A book with this ISBN already exists.'
            });
        }
        
        res.status(500).json({
            success: false,
            error: err.message || 'Internal server error'
        });
    }
});

// SEARCH BOOKS
router.get('/search', async (req, res) => {
    try {
        const books = await bookService.searchBooks(req.query);
        res.json({ success: true, data: books });
    } catch (err) {
        console.error('Error searching books:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET ALL BOOKS
router.get('/', async (req, res) => {
    try {
        const books = await bookService.searchBooks(req.query);
        res.json({ success: true, data: books });
    } catch (err) {
        console.error('Error fetching books:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Get available books (NEW - for borrow section)
router.get('/available', async (req, res) => {
    try {
        const books = await Book.findAll({
            attributes: [
                'BookID',
                'Title',
                'ISBN',
                'Genre',
                [sequelize.fn('COUNT', sequelize.col('copies.CopyID')), 'availableCopies']
            ],
            include: [{
                model: Copy,
                as: 'copies',
                attributes: [],
                where: { Status: 'Available' },
                required: true
            }],
            group: ['Book.BookID']
        });
        const result = books.map(b => ({
            BookID: b.BookID,
            Title: b.Title,
            displayTitle: `${b.Title} (${b.dataValues.availableCopies} available)`,
            availableCopies: b.dataValues.availableCopies,
            ISBN: b.ISBN,
            Genre: b.Genre
        }));

        res.json({ success: true, data: result });

    } catch (err) {
        console.error('Get available books error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});



// GET BOOK CATEGORIES/GENRES
router.get('/categories', async (req, res) => {
    try {
        const genres = await bookService.getGenres();
        res.json({ success: true, data: genres });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// GET BOOK DETAILS
router.get('/:id', async (req, res) => {
    try {
        const book = await bookService.getBookDetails(req.params.id);
        if (!book) {
            return res.status(404).json({ 
                success: false, 
                error: "Book not found" 
            });
        }

        res.json({ success: true, data: book });
    } catch (err) {
        console.error('Error getting book details:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});


// UPDATE BOOK
router.put('/:id', async (req, res) => {
    try {
        const updated = await bookService.updateBook(req.params.id, req.body);
        res.json({ success: true, data: updated });
    } catch (err) {
        console.error('Error updating book:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// ADD COPY TO BOOK
router.post('/:id/copies', async (req, res) => {
    try {
        const copy = await bookService.addBookCopy(req.params.id);
        res.status(201).json({ success: true, data: copy });
    } catch (err) {
        console.error('Error adding copy:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET AVAILABLE COPIES COUNT
router.get('/:id/available-copies', async (req, res) => {
    try {
        const count = await bookService.getAvailableCopies(req.params.id);
        res.json({ success: true, availableCopies: count });
    } catch (err) {
        console.error('Error getting available copies:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// TEST ROUTE
router.get('/test/connection', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Books API is working',
        timestamp: new Date()
    });
});

module.exports = router;