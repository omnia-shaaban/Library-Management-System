const { Book, Copy, Author, BookAuthor, sequelize } = require('../models');
const { Op } = require('sequelize');

class BookService {
    async searchBooks(filters) {
        const { title, author, category, isbn } = filters;

        const whereClause = {};
        if (title) whereClause.Title = { [Op.like]: `%${title}%` };
        if (category) whereClause.Genre = category;
        if (isbn) whereClause.ISBN = isbn;

        const includeAuthors = author ? {
            model: Author,
            as: 'authors',
            through: { attributes: [] },
            where: { FullName: { [Op.like]: `%${author}%` } },
            required: true
        } : {
            model: Author,
            as: 'authors',
            through: { attributes: [] },
            required: false
        };

        return await Book.findAll({
            where: whereClause,
            include: [
                includeAuthors,
                {
                    model: Copy,
                    as: 'copies',
                    attributes: ['CopyID', 'Status']
                }
            ]
        });
    }

    async addBook(bookData) {
        const t = await sequelize.transaction();
        try {
            console.log('📘 Service - Received bookData:', bookData);
            
            // Normalize incoming data
            const title = bookData.title || bookData.Title;
            const authorName = bookData.author || bookData.Author;
            const isbn = bookData.isbn || bookData.ISBN;
            const genre = bookData.genre || bookData.Genre || bookData.category || 'General';
            const publisher = bookData.publisher || bookData.Publisher || 'Unknown';
            const publishedYear = bookData.publishedYear || bookData.PublishedYear || new Date().getFullYear();
            const copies = parseInt(bookData.copies || bookData.Copies || 1);

            console.log('📘 Normalized data:', { title, authorName, isbn, genre, publisher, publishedYear, copies });

            // Validate required fields
            if (!title) throw new Error('Book title is required');
            if (!isbn) throw new Error('ISBN is required');
            if (!authorName) throw new Error('Author name is required');

            // Check if ISBN already exists
            const existingBook = await Book.findOne({
                where: { ISBN: isbn }
            });
            
            if (existingBook) {
                throw new Error(`Book with ISBN ${isbn} already exists`);
            }

            // 1. Create the Book
            console.log('📗 Creating book...');
            const book = await Book.create({
                Title: title,
                ISBN: isbn,
                Genre: genre,
                Publisher: publisher,
                PublishedYear: publishedYear
            }, { transaction: t });

            console.log('📗 Book created with ID:', book.BookID);

            // 2. Find or create Author
            console.log('👤 Finding/creating author...');
            let author = await Author.findOne({
                where: { FullName: authorName },
                transaction: t
            });

            if (!author) {
                console.log('👤 Creating new author...');
                author = await Author.create({
                    FullName: authorName,
                    Nationality: "Unknown"
                }, { transaction: t });
                console.log('👤 Author created with ID:', author.AuthorID);
            }

            // 3. Link Book ↔ Author
            console.log('🔗 Linking book to author...');
            await BookAuthor.create({
                BookID: book.BookID,
                AuthorID: author.AuthorID
            }, { transaction: t });

            // 4. Create Copies
            console.log('📚 Creating copies...');
            const copiesToCreate = Math.max(1, copies);
            for (let i = 0; i < copiesToCreate; i++) {
                await Copy.create({
                    BookID: book.BookID,
                    Status: "Available"
                }, { transaction: t });
            }

            console.log(`📚 Created ${copiesToCreate} copies`);

            await t.commit();
            console.log('✅ Transaction committed successfully');
            
            // Return the created book with associations
            const completeBook = await Book.findByPk(book.BookID, {
                include: [
                    {
                        model: Author,
                        as: 'authors',
                        through: { attributes: [] }
                    },
                    {
                        model: Copy,
                        as: 'copies',
                        attributes: ['CopyID', 'Status']
                    }
                ]
            });

            return completeBook;

        } catch (err) {
            await t.rollback();
            console.error('❌ Transaction rolled back due to error:', err.message);
            console.error('❌ Error stack:', err.stack);
            throw err;
        }
    }

    async getBookDetails(bookId) {
        return await Book.findByPk(bookId, {
            include: [
                {
                    model: Author,
                    as: 'authors',
                    through: { attributes: [] },
                    attributes: ['AuthorID', 'FullName', 'Nationality']
                },
                {
                    model: Copy,
                    as: 'copies',
                    attributes: ['CopyID', 'Status']
                }
            ]
        });
    }

    async updateBook(bookId, updates) {
        const book = await Book.findByPk(bookId);
        if (!book) throw new Error("Book not found");

        await book.update({
            Title: updates.title || updates.Title,
            Genre: updates.genre || updates.Genre,
            Publisher: updates.publisher || updates.Publisher,
            PublishedYear: updates.publishedYear || updates.PublishedYear
        });

        return book;
    }

    async addBookCopy(bookId) {
        return await Copy.create({
            BookID: bookId,
            Status: "Available"
        });
    }

    async getAvailableCopies(bookId) {
        return await Copy.count({
            where: { BookID: bookId, Status: 'Available' }
        });
    }

   async getGenres() {
    const genres = await Book.findAll({
        attributes: [
            [sequelize.fn('DISTINCT', sequelize.col('Genre')), 'Genre']
        ]
    });

    return genres.map(g => g.Genre);
}
}

module.exports = new BookService();