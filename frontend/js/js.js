const API_BASE_URL = 'http://localhost:3000'; 
const API_BASE_URL2 = 'http://localhost:3000/api';

const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : ''
});

//////////////////////////////log in////////////////////////////done
async function login(event) {
    event.preventDefault();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    console.log('Attempting login with:', { username, password });

    const result = await loginAPI({ username, password });

    console.log('Login API result:', result);

    if (result.success && result.token) {

        currentUser = {
            id: result.user.id,
            username: result.user.username,
            role: result.user.role,
            name: result.user.name
        };

        console.log('Current user set:', currentUser);

        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(currentUser));

        closeModal('loginModal');
        document.getElementById('loginForm').reset();

        updateNavigation();

        document.getElementById('loginBtn').style.display = 'none';
        document.getElementById('signupBtn').style.display = 'none';
        document.getElementById('logoutBtn').style.display = 'block';

        alert(`Welcome ${currentUser.name}! (${currentUser.role})`);

        showSection('home');

        return true;

    } else {
        const errorMsg = result.message || result.error || 'Login failed';
        alert(`Login failed: ${errorMsg}`);
        return false;
    }
}


async function loginAPI(credentials) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                Username: credentials.username,   // ← مهم!
                Password: credentials.password    // ← مهم!
            })
        });

        const result = await response.json();
        console.log('Login result:', result);

        return result;

    } catch (error) {
        console.error('Error logging in:', error);
        return {
            success: false,
            message: 'Login failed',
            error: error.message
        };
    }
}
///////////////////////////////signup//////////////////done

async function signup(e) {
    e.preventDefault();

    const fullName = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const phone = document.getElementById("signupPhone").value;
    const username = document.getElementById("signupUsername").value;
    const password = document.getElementById("signupPassword").value;

    const address = "Alexandria";  // 👈 DEFAULT VALUE

    const res = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            FullName: fullName,
            Email: email,
            Phone: phone,
            Username: username,
            Password: password,
            Address: address   // 👈 اتبعت خلاص
        })
    });

    const data = await res.json();

    if (res.ok) {
        alert("Account created successfully!");
        closeSignupModal();
    } else {
        alert(data.message || "Signup failed!");
    }
}


// ======== API Call ========        //doneeee
async function signupAPI(userData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                FullName: userData.fullName,
                Username: userData.username,
                Password: userData.password,
                Email: userData.email,
                Phone: userData.phone,
                Address: userData.address
            })
        });

        if (!response.ok) {
            throw new Error('Sign Up failed');
        }

        const result = await response.json();
        console.log('Sign Up response:', result);
        return result;

    } catch (error) {
        console.error('Error signing up:', error);
        return { 
            success: false, 
            message: 'Sign Up failed',
            error: error.message 
        };
    }
}
//////////////////////////////////////////////////////////
function logout() {
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.getElementById('loginBtn').style.display = 'block';
    document.getElementById('signupBtn').style.display = 'block';
    document.getElementById('logoutBtn').style.display = 'none';
    updateNavigation();
    showSection('home');
}


///////////////////////////////////////////////////////////////////////
async function fetchBooks(filters = {}) {   //done
    try {
        const queryParams = new URLSearchParams();

        if (filters.title) queryParams.append('title', filters.title);
        if (filters.genre) queryParams.append('genre', filters.genre);

        const response = await fetch(`${API_BASE_URL}/api/books/search?${queryParams.toString()}`);
        const result = await response.json();

        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error fetching books:', error);
        return [];
    }
}

async function addBookToAPI(bookData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/books`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(bookData)
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error adding book:', error);
        return { success: false, error: error.message };
    }
}


async function registerMemberAPI(memberData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(memberData)
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error registering member:', error);
        return { success: false, error: error.message };
    }
}

async function fetchLoans(status = 'active') {     // for borrow/return section
    try {
        console.log(`Fetching ${status} loans...`);
        const response = await fetch(`${API_BASE_URL2}/loans/status/${status}`);
        const result = await response.json();
        console.log('Loans response:', result);
        return result;
    } catch (error) {
        console.error('Error fetching loans:', error);
        return { success: false, error: error.message };
    }
}
async function fetchMyLoans(memberId) {
    try {
        const response = await fetch(`${API_BASE_URL2}/loans/active/${memberId}`);
        const result = await response.json();
        console.log("My loans:", result);
        return result;
    } catch (error) {
        console.error("Error fetching my loans:", error);
        return { success: false };
    }
}



async function borrowBookAPI(loanData) {  //done
  try {
    const response = await fetch(`${API_BASE_URL2}/loans/borrow`, {  // <- لاحظ المسار
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loanData)
    });
    return await response.json();
  } catch (err) {
    console.error('Error borrowing book:', err);
    return { success: false, error: err.message };
  }
}

async function returnBookAPI(loanId) {  //for borrow return section  done
    try {
        console.log('Returning loan:', loanId);
        const response = await fetch(`${API_BASE_URL2}/loans/return/${loanId}`, {
            method: 'POST',
            headers: getHeaders()
        });
        const result = await response.json();
        console.log('Return result:', result);
        return result;
    } catch (error) {
        console.error('Error returning book:', error);
        return { success: false, error: error.message };
    }
}


async function fetchStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/reports/stats`);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error fetching stats:', error);
        return { success: false, error: error.message };
    }
}

async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/books/categories`);
        const result = await response.json();

        if (!result.success) return [];

        const categories = result.data.filter(c => c && c.trim() !== "");

        const select = document.getElementById('categoryFilter');
        // مسح أي خيارات قديمة ما عدا All Categories
        select.innerHTML = '<option value="">All Categories</option>';

        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            select.appendChild(option);
        });

        return categories;
    } catch (err) {
        console.error("Error fetching categories:", err);
        return [];
    }
}


async function fetchActiveMembers() {
    try {
        console.log('Fetching active members...');
        const response = await fetch(`${API_BASE_URL2}/members/active`);
        const result = await response.json();
        console.log('Active members response:', result);
        return result;
    } catch (error) {
        console.error('Error fetching active members:', error);
        return { success: false, error: error.message };
    }
}

async function fetchAvailableBooks() {   // for borrow/return section
    try {
        console.log('Fetching available books...');
        const response = await fetch(`${API_BASE_URL2}/books/available`);
        const result = await response.json();
        console.log('Available books response:', result);
        return result;
    } catch (error) {
        console.error('Error fetching available books:', error);
        return { success: false, error: error.message };
    }
}

async function updateMemberAPI(memberId, updateData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/members/${memberId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(updateData)
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error updating member:', error);
        return { success: false, error: error.message };
    }
}

async function fetchMostBorrowedBooks(limit = 5) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/reports/most-borrowed?limit=${limit}`);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error fetching most borrowed books:', error);
        return { success: false, error: error.message };
    }
}

async function loadBorrowReturn() {  //done
    if (!currentUser) {
        alert('Please login to manage borrowing');
        showSection('home');
        return;
    }
    if (currentUser.role !== 'admin' && currentUser.role !== 'Librarian') {
        alert('Access denied. Only librarians can manage borrowing.');
        showSection('home');
        return;
    }

    console.log('🔧 Loading borrow/return section...');

    try {
        // 1. Load active members
        console.log('📋 Fetching ACTIVE members...');
        const membersResult = await fetch(`${API_BASE_URL2}/members/active`);
        const membersData = await membersResult.json();
        console.log('Active members API result:', membersData);
        
        const memberSelect = document.getElementById('borrowMemberId');
        if (memberSelect) {
            if (membersData.success && membersData.data && membersData.data.length > 0) {
                memberSelect.innerHTML = '<option value="">Select Member</option>' + 
                    membersData.data.map(member => 
                        `<option value="${member.MemberID}">
                            ${member.MemberID} - ${member.FullName} ${member.Email ? `(${member.Email})` : ''}
                        </option>`
                    ).join('');
                console.log(`✅ Loaded ${membersData.data.length} ACTIVE members`);
            } else {
                memberSelect.innerHTML = '<option value="">No active members found</option>';
                console.warn('⚠️ No active members or API error:', membersData);
            }
        }

    console.log('📚 Fetching AVAILABLE books...');
const booksResult = await fetch(`${API_BASE_URL2}/books/available`);
const booksData = await booksResult.json();
console.log('Available books API result:', booksData);

const bookSelect = document.getElementById('borrowBookId');

if (bookSelect) {
    if (booksData.success && booksData.data && booksData.data.length > 0) {

        bookSelect.innerHTML =
            '<option value="">Select Book</option>' +
            booksData.data.map(book => {
                
                const bookId = book.BookID;

                // لو الباك إند راجع displayTitle يبقى نستخدمه
                const displayText =
                    book.displayTitle ||
                    `${book.Title} (${book.availableCopies} available)`;

                return `<option value="${bookId}">${displayText}</option>`;
            }).join('');

        console.log(`✅ Loaded ${booksData.data.length} available books`);
    } else {
        bookSelect.innerHTML = '<option value="">No available books found</option>';
    }
}

        // 3. Display active loans
        console.log('📖 Displaying active loans...');
        await displayActiveLoans();
        
    } catch (error) {
        console.error('❌ Error loading borrow/return page:', error);
        alert('Error loading borrow/return data. Check console for details.');
    }
}


 
async function displayActiveLoans() {   //done
    const container = document.getElementById('activeLoansContainer');
    if (!container) {
        console.error('activeLoansContainer not found!');
        return;
    }

    try {
        console.log('Fetching active loans from API...');
        
        // استدعاء API القروض النشطة
        const result = await fetchLoans('active');
        console.log('Loans API result:', result);
        
        if (!result.success || !result.data) {
            container.innerHTML = '<p style="text-align: center; color: var(--gray);">Error loading loans</p>';
            console.error('API returned error or no data:', result);
            return;
        }

        const loans = result.data;
        console.log(`Found ${loans.length} active loans`);
        
        if (loans.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--gray);">No active loans</p>';
            return;
        }

        container.innerHTML = loans.map(loan => {
            console.log('Processing loan:', loan);
            
            const today = new Date();
            const dueDate = new Date(loan.DueDate);
            const isOverdue = dueDate < today;
            const daysLate = isOverdue ? Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)) : 0;
            const fine = daysLate * 0.5; 
            
            // استخراج اسم العضو - عدة احتمالات حسب شكل البيانات
            let memberName = 'Unknown Member';
            if (loan.member && loan.member.FullName) {
                memberName = loan.member.FullName;
            } else if (loan.Member && loan.Member.FullName) {
                memberName = loan.Member.FullName;
            } else if (loan.MemberName) {
                memberName = loan.MemberName;
            }
            
            // استخراج اسم الكتاب - عدة احتمالات حسب شكل البيانات
            let bookTitle = 'Unknown Book';
            if (loan.copy && loan.copy.book && loan.copy.book.Title) {
                bookTitle = loan.copy.book.Title;
            } else if (loan.Copy && loan.Copy.Book && loan.Copy.Book.Title) {
                bookTitle = loan.Copy.Book.Title;
            } else if (loan.book && loan.book.Title) {
                bookTitle = loan.book.Title;
            } else if (loan.Book && loan.Book.Title) {
                bookTitle = loan.Book.Title;
            } else if (loan.BookTitle) {
                bookTitle = loan.BookTitle;
            }
            
            // استخراج LoanID
            const loanId = loan.LoanID || loan.id || loan.loanId;

            return `
                <div class="loan-item ${isOverdue ? 'overdue' : ''}">
                    <div class="loan-header">
                        <h4>${bookTitle}</h4>
                        ${isOverdue ? '<span class="status-badge badge-suspended">OVERDUE</span>' : ''}
                    </div>
                    <p style="color: var(--gray); margin-bottom: 10px;">
                        ${memberName} (${loan.MemberID || 'N/A'})
                    </p>
                    <div class="loan-details">
                        <div class="loan-detail-item">
                            <p>Borrowed</p>
                            <strong>${formatDate(loan.LoanDate)}</strong>
                        </div>
                        <div class="loan-detail-item">
                            <p>Due Date</p>
                            <strong style="color: ${isOverdue ? 'var(--danger)' : 'var(--dark-color)'}">
                                ${formatDate(loan.DueDate)}
                            </strong>
                        </div>
                        <div class="loan-detail-item">
                            <p>Fine</p>
                            <strong style="color: ${fine > 0 ? 'var(--danger)' : 'var(--success)'}">
                                ${fine.toFixed(2)} EGP
                            </strong>
                        </div>
                    </div>
                    <button class="btn-return" onclick="returnBook(${loanId})">Return Book</button>
                </div>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Error displaying loans:', error);
        container.innerHTML = '<p style="text-align: center; color: var(--danger);">Error loading loans</p>';
    }
}

async function borrowBook(event) {  //done
  event.preventDefault();
  const memberId = document.getElementById('borrowMemberId').value;
  const bookId = document.getElementById('borrowBookId').value;
  if (!memberId || !bookId) { alert('Please select both member and book'); return; }

  const loanData = { MemberID: Number(memberId), BookID: Number(bookId), LibrarianID: currentUser?.id || 1 };
  const result = await borrowBookAPI(loanData);

  if (result.success && result.data) {
    // عرض رساله و إعادة تحميل الجزء المتعلق بالقروض فقط
    alert('Book borrowed successfully!');
    // إما نعيد تحميل loans:
    await displayActiveLoans();
    // ونعيد تحميل select الكتب المتاحة
    await loadBorrowReturn(); // هذا يُعيد تهيئة القوائم
  } else {
    alert('Failed to borrow: ' + (result.error || 'Unknown error'));
  }
}

async function returnBook(loanId) {  //done
    if (!confirm('Are you sure you want to return this book?')) return;

    try {
        const result = await returnBookAPI(loanId);
        
        if (result.success) {
            displayActiveLoans();
            alert('Book returned successfully!');
        } else {
            alert(`Failed to return book: ${result.error}`);
        }
        
    } catch (error) {
        console.error('Error returning book:', error);
        alert('Error returning book');
    }
}

function updateNavigation() {
    console.log('Updating navigation for user:', currentUser);
    
    const navMenu = document.getElementById('navMenu');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userNameDisplay = document.getElementById('userNameDisplay');
    
    if (!currentUser) {
        // حالة عدم تسجيل الدخول
        if (loginBtn) loginBtn.style.display = 'block';
        if (signupBtn) signupBtn.style.display = 'block';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (userNameDisplay) userNameDisplay.style.display = 'none';
        
        // إخفاء أقسام المدير
        hideAdminSections();
        return;
    }
    
    // حالة تسجيل الدخول
    if (loginBtn) loginBtn.style.display = 'none';
    if (signupBtn) signupBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'block';
    
    // عرض اسم المستخدم
    if (userNameDisplay) {
        userNameDisplay.style.display = 'block';
        userNameDisplay.textContent = `${currentUser.name} (${currentUser.role})`;
    }
    
    // تحديث القائمة بناءً على الدور
    if (currentUser.role === 'Librarian' || currentUser.role === 'admin') {
        showAdminSections();
    } else {
        hideAdminSections();
    }
    
    // تحديث عنصر القائمة "استعاراتي"
    const myBorrowedItem = document.getElementById('navMyBorrowed');
    if (myBorrowedItem) {
        myBorrowedItem.style.display = currentUser.role === 'Member' ? 'block' : 'none';
    }
}

function showSection(sectionId) {
    console.log('Showing section:', sectionId, 'for user:', currentUser);
    
    // التحقق من الصلاحيات
    const adminOnlySections = ['members', 'borrow', 'reports'];
    
    if (adminOnlySections.includes(sectionId)) {
        if (!currentUser) {
            alert('Please login to access this section');
            showLoginModal();
            return;
        }
        
        if (currentUser.role !== 'Librarian' && currentUser.role !== 'admin') {
            alert('Access denied. This section is only available for librarians.');
            return;
        }
    }
    
    if (sectionId === 'myBorrowedBooks') {
        if (!currentUser) {
            alert('Please login to view your borrowed books');
            showLoginModal();
            return;
        }
        
        if (currentUser.role !== 'Member') {
            alert('This section is for members only');
            return;
        }
    }

    // إخفاء كل الأقسام
    const sections = ['home', 'about', 'catalogue', 'members', 'borrow', 'reports', 'contact', 'myBorrowedBooks'];
    sections.forEach(id => {
        const section = document.getElementById(id);
        if (section) {
            section.style.display = 'none';
        }
    });

    // عرض القسم المطلوب
    const selectedSection = document.getElementById(sectionId);
    if (selectedSection) {
        selectedSection.style.display = 'block';
        console.log('Section displayed:', sectionId);
    } else {
        console.error('Section not found:', sectionId);
    }

    // تحميل البيانات حسب القسم
    switch(sectionId) {
        case 'home':
            loadHome();
            break;
        case 'catalogue':
            loadCatalogue();
            break;
        case 'members':
            loadMembers();
            break;
        case 'borrow':
            loadBorrowReturn();
            break;
        case 'reports':
            loadReports();
            break;
        case 'myBorrowedBooks':
            loadMyBorrowedBooks();
            break;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showAdminSections() {
    console.log('Showing admin sections');
    
    // العناصر التي تظهر فقط للمدير
    const adminSections = ['members', 'borrow', 'reports'];
    
    adminSections.forEach(sectionId => {
        const navItem = document.querySelector(`a[href="#${sectionId}"]`);
        if (navItem) {
            const li = navItem.closest('li');
            if (li) li.style.display = 'block';
        }
    });
}

function hideAdminSections() {
    console.log('Hiding admin sections');
    
    // العناصر التي تخفي للمستخدم العادي
    const adminSections = ['members', 'borrow', 'reports'];
    
    adminSections.forEach(sectionId => {
        const navItem = document.querySelector(`a[href="#${sectionId}"]`);
        if (navItem) {
            const li = navItem.closest('li');
            if (li) li.style.display = 'none';
        }
    });
}
// =============================
// 1) متغير Global يخزن كل الـ Members
// =============================
let allMembers = [];


// =============================
// 2) تحميل الميمبرز من الـ API
// =============================
async function loadMembers() {
    try {
        const response = await fetch(`${API_BASE_URL2}/members`);
        const result = await response.json();

        if (result.success) {
            allMembers = result.data;   // نخزن الداتا
            displayMembers(allMembers); // نعرضها
        } else {
            console.error("Failed to load members:", result.error);
        }
    } catch (err) {
        console.error("Error loading members:", err);
    }
}

// نادِيه فورًا
loadMembers();


// =============================
// 3) فلترة الميمبرز على حسب البحث
// =============================
function filterMembers() {
    const searchTerm = document.getElementById('memberSearchInput').value.toLowerCase();

    if (!Array.isArray(allMembers)) {
        console.error("allMembers is not loaded yet");
        return;
    }

    const filtered = allMembers.filter(member =>
        member.FullName.toLowerCase().includes(searchTerm) ||
        member.Email.toLowerCase().includes(searchTerm) ||
        member.MemberID.toString().includes(searchTerm) ||
        (member.Phone || '').toLowerCase().includes(searchTerm)
    );

    displayMembers(filtered);
}



let books = [];
let members = [];
let loans = [];
let reservations = [];
let currentUser = null;
let settings = {
    loanPeriod: 14,
    finePerDay: 0.50
};

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-GB');
}

function calculateFine(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    const daysLate = Math.floor((today - due) / (1000 * 60 * 60 * 24));
    return daysLate > 0 ? daysLate * settings.finePerDay : 0;
}

function generateId(prefix, array) {
    const numbers = array.map(item => parseInt(item.id?.replace(prefix, ''))).filter(n => !isNaN(n));
    const maxNumber = numbers.length > 0 ? Math.max(...numbers) : 0;
    return prefix + String(maxNumber + 1).padStart(3, '0');
}

function toggleMenu() {
    document.getElementById('navMenu').classList.toggle('active');
}

function showLoginModal() {
    openModal('loginModal');
}

function showSignupModal() {
    openModal('signupModal');
}

function closeSignupModal() {
    document.getElementById("signupModal").style.display = "none";
}

function showAddBookModal() {
    console.log('Showing add book modal for user:', currentUser);
    
    // التحقق من تسجيل الدخول
    if (!currentUser) {
        alert('Please login to add books');
        showLoginModal();
        return;
    }
    
    // التحقق من الصلاحيات
    if (currentUser.role !== 'Librarian' && currentUser.role !== 'admin') {
        alert('Only librarians can add books');
        return;
    }
    
    // فتح المودال
    openModal('addBookModal');
}

async function loadHome() {
    await loadCatalogue();
    await loadCategories();
}

async function loadCatalogue() {
    try {
        allBooks = await fetchBooks(); // هنا هنتأكد إن كل الكتب موجودة
        displayBooks(allBooks);
        await loadCategories(); // تحميل الكاتيجوريز بعد كل الكتب
    } catch (error) {
        console.error('Error loading catalogue:', error);
        displayBooks([]);
    }
}



let allBooks = []; // هنا هنتخزن كل الكتب
let allCategories = []; // هنا هنتخزن الكاتيجوريز

// تحميل الكتب من API
async function loadBooks() {
    allBooks = await fetchBooks(); // fetchBooks موجودة عندك
    filterBooks(); // نعرض الكتب مباشرة بعد التحميل
}

function displayBooks(booksToDisplay) {
    const booksGrid = document.getElementById('booksGrid');
    if (!booksGrid) return;

    booksGrid.innerHTML = booksToDisplay.map(book => {
        const availableCopies = book.copies ?
            book.copies.filter(copy => copy.Status === 'Available').length : 0;

        const isAvailable = availableCopies > 0;
        const statusClass = isAvailable ? 'status-available' : 'status-borrowed';
        const statusText = isAvailable ? 'Available' : 'Borrowed';
        const authorName = book.authors && book.authors.length > 0 ?
            book.authors.map(a => a.FullName).join(', ') : 'Unknown Author';

        return `
            <div class="product-card" onclick="showBookDetail(${book.BookID})">
                <img src="${book.Image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'}" 
                     alt="${book.Title}" class="product-image">
                <div class="product-content">
                    <h3>${book.Title}</h3>
                    <p>${authorName}</p>
                    <div class="book-info">
                        <span class="book-status ${statusClass}">${statusText}</span>
                        <span class="book-copies">${availableCopies} available</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}


async function loadCategories() {      ///////
    try {
        const categoriesData = await fetchCategories();
        const categoryGrid = document.getElementById('categoryGrid');
        
        if (!categoryGrid || !categoriesData.length) return;

        categoryGrid.innerHTML = categoriesData.map(category => {
            return `
                <div class="category-card" onclick="filterByCategory('${category}')">
                    <img src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400" 
                         alt="${category}" class="category-image">
                    <div class="category-name">${category}</div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// لما المستخدم يضغط على كاتيجوري
// لما المستخدم يضغط على كاتيجوري
async function filterByCategory(category) {
    console.log(` Filtering by category: ${category}`);
    
    // 1. تأكد أننا في قسم الكتالوج
    if (document.getElementById('catalogue').style.display === 'none') {
        showSection('catalogue');
        // انتظر قليلاً لتحميل القسم
        setTimeout(() => filterByCategory(category), 300);
        return;
    }
    
    // 2. ضبط قيمة الفلتر في dropdown
    const select = document.getElementById('categoryFilter');
    if (select) {
        select.value = category;
        console.log(`✅ Set filter dropdown to: ${category}`);
    }
    
    // 3. إذا لم تكن الكتب محملة بعد
    if (!allBooks || allBooks.length === 0) {
        console.log('📚 Loading books first...');
        await loadCatalogue();
    }
    
    // 4. فلترة الكتب المحملة
    if (allBooks && allBooks.length > 0) {
        const filteredBooks = allBooks.filter(book => {
            const bookCategory = (book.Genre || book.genre || '').toLowerCase();
            const searchCategory = category.toLowerCase();
            return bookCategory.includes(searchCategory);
        });
        
        console.log(`📊 Found ${filteredBooks.length} books in category: ${category}`);
        displayBooks(filteredBooks);
        
        // 5. عرض رسالة إذا لم توجد كتب
        if (filteredBooks.length === 0) {
            const booksGrid = document.getElementById('booksGrid');
            if (booksGrid) {
                booksGrid.innerHTML += `
                    <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #666; background: #f8f9fa; border-radius: 12px; margin-top: 20px;">
                        <i class="fas fa-search" style="font-size: 48px; margin-bottom: 20px; color: #ccc;"></i>
                        <p>No books found in "${category}" category</p>
                        <button onclick="filterBooks()" 
                                style="margin-top: 15px; padding: 8px 20px; background: var(--primary-color); color: white; border: none; border-radius: 6px;">
                            Show All Books
                        </button>
                    </div>
                `;
            }
        }
    } else {
        console.log('⚠️ No books to filter');
    }
    
    // 6. التمرير لأعلى
    const catalogueSection = document.getElementById('catalogue');
    if (catalogueSection) {
        catalogueSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}




function filterBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase() || '';
    const category = document.getElementById('categoryFilter').value.toLowerCase() || '';

    const filtered = allBooks.filter(book => {
        const matchesSearch =
            book.Title.toLowerCase().includes(searchTerm) ||
            (book.authors && book.authors.some(a => a.FullName.toLowerCase().includes(searchTerm))) ||
            book.ISBN.toLowerCase().includes(searchTerm);

        const bookCategory = (book.Genre || book.genre || book.Category || '').toLowerCase();
        const matchesCategory = !category || bookCategory.includes(category);

        return matchesSearch && matchesCategory;
    });

    displayBooks(filtered);
}


async function getBookDetails(bookId) {   //done
    try {
        const response = await fetch(`${API_BASE_URL}/api/books/${bookId}`);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error fetching book details:', error);
        return { success: false, error: error.message };
    }
}


async function showBookDetail(bookId) {
    const result = await getBookDetails(bookId);
    
    if (!result.success) {
        alert('Error loading book details');
        return;
    }

    const book = result.data;

    // حساب النسخ المتاحة والكلي
    const totalCopies = book.copies ? book.copies.length : 0;
    const availableCopies = book.copies ? 
        book.copies.filter(copy => copy.Status === 'Available').length : 0;
    
    // تحديد الحالة
    const statusText = availableCopies > 0 ? 'Available for Borrowing' : 'Currently Borrowed';

    // أسماء المؤلفين
    const authorNames = book.authors && book.authors.length > 0 ? 
        book.authors.map(a => a.FullName).join(', ') : 'Unknown Author';
    
    const content = `
        <h2>${book.Title}</h2>
        <img src="${book.Image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400'}" 
             alt="${book.Title}" style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 8px; margin: 20px 0;">
        <p><strong>Author:</strong> ${authorNames}</p>
        <p><strong>ISBN:</strong> ${book.ISBN}</p>
        <p><strong>Genre:</strong> ${book.Genre || 'N/A'}</p>
        <p><strong>Publisher:</strong> ${book.Publisher || 'N/A'}</p>
        <p><strong>Published Year:</strong> ${book.PublishedYear || 'N/A'}</p>
        <p><strong>Total Copies:</strong> ${totalCopies}</p>
        <p><strong>Available Copies:</strong> ${availableCopies}</p>
        <p><strong>Status:</strong> ${statusText}</p>
        <div style="margin-top: 20px;">
            <span class="book-status ${availableCopies > 0 ? 'status-available' : 'status-borrowed'}" 
                  style="padding: 8px 20px; font-size: 14px;">
                ${statusText}
            </span>
        </div>
    `;

    document.getElementById('bookDetailContent').innerHTML = content;
    openModal('bookDetailModal');
}

async function addBook(event) {
    event.preventDefault();
    
    // التحقق من تسجيل الدخول
    if (!currentUser) {
        alert('Please login to add books');
        showLoginModal();
        return;
    }
    
    // التحقق من الصلاحيات
    if (currentUser.role !== 'Librarian' && currentUser.role !== 'admin') {
        alert('Only librarians can add books');
        return;
    }
    
    // جمع البيانات من النموذج
    const form = event.target;
    const bookData = {
        title: form.title.value,
        author: form.author.value,
        isbn: form.isbn.value,
        genre: form.category.value || 'General',
        copies: parseInt(form.copies.value) || 1,
        publisher: 'Unknown',
        publishedYear: new Date().getFullYear()
    };

    // التحقق من البيانات المطلوبة
    if (!bookData.title || !bookData.isbn || !bookData.author) {
        alert('Title, ISBN, and Author are required');
        return;
    }

    console.log('📤 Sending book data:', bookData);

    try {
        // إضافة الكتاب
        const response = await fetch(`${API_BASE_URL}/api/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : ''
            },
            body: JSON.stringify(bookData)
        });

        const result = await response.json();
        console.log('📥 Add book response:', result);
        
        if (result.success) {
            // إعادة تعيين النموذج وإغلاق المودال
            closeModal('addBookModal');
            form.reset();
            
            // إعادة تحميل الكتب
            await loadCatalogue();
            
            alert(`✅ Book "${bookData.title}" added successfully with ${bookData.copies} copies!`);
        } else {
            const errorMsg = result.details ? 
                result.details.map(d => `${d.field}: ${d.message}`).join('\n') :
                result.error || 'Unknown error';
            alert(`❌ Failed to add book:\n${errorMsg}`);
        }
    } catch (error) {
        console.error('Error adding book:', error);
        alert('❌ Error adding book. Please check console for details.');
    }
}


async function fetchMembers() {
    try {
        const response = await fetch(`${API_BASE_URL2}/members`);
        const result = await response.json();

        if (result.success) {
            displayMembers(result.data);
        } else {
            console.error('API Error:', result.error);
        }
    } catch (error) {
        console.error('Error fetching members:', error);
    }
}



async function displayMembers(members) {    //done
    const tableBody = document.getElementById('membersTableBody');
    if (!tableBody) {
        console.error('membersTableBody not found');
        return;
    }

    if (!Array.isArray(members) || members.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 40px; color: #666;">
                    <i class="fas fa-users-slash" style="font-size: 24px; margin-bottom: 10px; display: block;"></i>
                    No members found
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = members.map(member => `
        <tr id="member-row-${member.MemberID}">
            <td>${member.MemberID}</td>
            <td><strong>${member.FullName}</strong></td>
            <td>${member.Email}</td>
            <td>${member.Phone || 'N/A'}</td>
            <td>${new Date(member.RegistrationDate).toLocaleDateString('en-GB')}</td>
            <td style="text-align: center; font-weight: 600;">
                ${member.Loans || member.ActiveLoansCount || 0}
            </td>
            <td style="color: ${(member.Fines || 0) > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                ${member.Fines ? member.Fines.toFixed(2) : '0.00'} EGP
            </td>
            <td class="member-status">
                <span class="status-badge ${member.Status === 'ACTIVE' ? 'active' : 'suspended'}">
                    ${member.Status}
                </span>
            </td>
            <td>
                <button class="toggle-btn ${member.Status === 'ACTIVE' ? 'btn-suspend' : 'btn-activate'}" 
                        onclick="toggleMemberStatus(${member.MemberID}, '${member.Status}')"
                        title="${member.Status === 'ACTIVE' ? 'Suspend this member' : 'Activate this member'}">
                    <i class="fas ${member.Status === 'ACTIVE' ? 'fa-user-slash' : 'fa-user-check'}"></i>
                    ${member.Status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                </button>
            </td>
        </tr>
    `).join('');
}

async function toggleMemberStatus(memberId, currentStatus) {   //done
   
    try {
        const response = await fetch(`${API_BASE_URL2}/members/${memberId}/toggle`, {
            method: 'PUT',
            headers: getHeaders() // تأكد من إضافة headers إذا كان يحتاج auth
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('Toggle status result:', result);

        if (result.success) {
            // الطريقة الصحيحة للوصول للبيانات
            const newStatus = result.data?.Status || result.newStatus;
            
            if (newStatus) {
                const row = document.getElementById(`member-row-${memberId}`);
                if (row) {
                    // تحديث الـ badge
                    const statusCell = row.querySelector('.member-status');
                    if (statusCell) {
                        statusCell.innerHTML = `
                            <span class="status-badge ${newStatus === 'ACTIVE' ? 'active' : 'suspended'}">
                                ${newStatus}
                            </span>
                        `;
                    }

                    // تحديث الزر
                    const button = row.querySelector('.toggle-btn');
                    if (button) {
                        button.innerHTML = `<i class="fas ${newStatus === 'ACTIVE' ? 'fa-user-slash' : 'fa-user-check'}"></i>
                                           ${newStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}`;
                        button.className = `toggle-btn ${newStatus === 'ACTIVE' ? 'btn-suspend' : 'btn-activate'}`;
                        button.title = `${newStatus === 'ACTIVE' ? 'Suspend this member' : 'Activate this member'}`;
                        
                        // تحديث onclick للزر الجديد
                        button.setAttribute('onclick', `toggleMemberStatus(${memberId}, '${newStatus}')`);
                    }
                }
                
                // إعادة تحميل بيانات الأعضاء للحصول على أحدث المعلومات
                await loadMembers();
            }
        } else {
            alert(`Failed to update status: ${result.error || 'Unknown error'}`);
        }
        
    } catch (err) {
        console.error('Failed to toggle status:', err);
        alert('Error updating member status. Please try again.');
    }
}
// تحميل البيانات أول ما الصفحة تتفتح
window.addEventListener('DOMContentLoaded', fetchMembers);


async function loadReports() {
    console.log("Loading reports...");

    if (!currentUser) {
        alert("Please login to view reports");
        showSection("home");
        return;
    }

    if (currentUser.role !== "admin" && currentUser.role !== "Librarian") {
        alert("Access denied.");
        showSection("home");
        return;
    }

    try {
        // 1) الإحصائيات العامة
        const statsRes = await fetch(`${API_BASE_URL}/api/reports/stats`);
        const stats = await statsRes.json();
        updateReportsUI(stats);

        // 2) أكثر الكتب استعارة
        const booksRes = await fetch(`${API_BASE_URL}/api/reports/most-borrowed`);
        const books = await booksRes.json();
        updatePopularBooksChart(books);

        // 3) أفضل الأعضاء
        const membersRes = await fetch(`${API_BASE_URL}/api/reports/top-members`);
        const members = await membersRes.json();
        updateTopMembersChart(members);

    } catch (err) {
        console.error("Reports loading error:", err);
    }
}

function updateTopMembersChart(members) {
    const container = document.getElementById("topMembersChart");
    if (!container || !members.length) return;

    container.innerHTML = members.map(member => {
        return `
            <div class="chart-bar">
                <div class="chart-label">
                    <span>${member.FullName || "Unknown Member"}</span>
                    <strong>${member.loanCount || 0}</strong>
                </div>
                <div class="chart-progress">
                    <div class="chart-fill" style="width: ${(member.loanCount || 0) * 20}%">
                        ${member.loanCount || 0}
                    </div>
                </div>
            </div>
        `;
    }).join("");
}



function updateReportsUI(stats) {  /////
    console.log('Updating reports UI with data:', stats);
    
    // التحقق من وجود البيانات
    if (!stats) {
        console.error('No stats data received');
        stats = {
            totalBooks: 0,
            totalMembers: 0,
            borrowedBooks: 0,
            overdueBooks: 0
        };
    }
    
    // تحديث عناصر الإحصائيات
    const totalBooksEl = document.getElementById('totalBooksCount');
    const totalMembersEl = document.getElementById('totalMembersCount');
    const borrowedBooksEl = document.getElementById('borrowedBooksCount');
    const overdueBooksEl = document.getElementById('overdueBooksCount');
    
    if (totalBooksEl) totalBooksEl.textContent = stats.totalBooks || 0;
    if (totalMembersEl) totalMembersEl.textContent = stats.totalMembers || 0;
    if (borrowedBooksEl) borrowedBooksEl.textContent = stats.borrowedBooks || 0;
    if (overdueBooksEl) overdueBooksEl.textContent = stats.overdueBooks || 0;
    
    console.log('Stats updated:', {
        totalBooks: stats.totalBooks || 0,
        totalMembers: stats.totalMembers || 0,
        borrowedBooks: stats.borrowedBooks || 0,
        overdueBooks: stats.overdueBooks || 0
    });
}

function updatePopularBooksChart(books) {
    const chartContainer = document.getElementById('mostBorrowedChart');
    if (!chartContainer || !books.length) return;

    const maxBorrowCount = Math.max(...books.map(b => b.borrowCount || 0));

    chartContainer.innerHTML = books.map(book => {
        const percentage = maxBorrowCount > 0 ? (book.borrowCount / maxBorrowCount) * 100 : 0;
        return `
            <div class="chart-bar">
                <div class="chart-label">
                    <span>${book.Title || 'Unknown Book'}</span>
                    <strong>${book.borrowCount || 0}</strong>
                </div>
                <div class="chart-progress">
                    <div class="chart-fill" style="width: ${percentage}%">
                        ${book.borrowCount || 0}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}


function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
        setTimeout(() => {
            event.target.style.display = 'none';
        }, 300);
    }
}
async function loadMyBorrowedBooks() {
    const container = document.getElementById("myBorrowedList");
    if (!container) return;

    if (!currentUser) {
        container.innerHTML = "<p>Please login to see your borrowed books.</p>";
        return;
    }

    try {
        const memberId = currentUser.id;
        console.log("Loading section: myBorrowedBooks for user:", currentUser);

        const result = await fetchMyLoans(memberId);

        if (!result.success || result.data.length === 0) {
            container.innerHTML = "<p>You have no borrowed books.</p>";
            return;
        }

        const loans = result.data;

        container.innerHTML = loans.map(loan => {
            const isLate = new Date(loan.DueDate) < new Date();
            return `
                <div class="borrowed-book-card">
                    <h3>${loan.copy?.book?.Title || "Unknown Book"}</h3>
                    <p><strong>Borrowed on:</strong> ${formatDate(loan.LoanDate)}</p>
                    <p><strong>Due Date:</strong> ${formatDate(loan.DueDate)}</p>
                    <p class="${isLate ? "late" : "ontime"}">
                        Status: ${isLate ? "Late" : "On time"}
                    </p>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error("Error loading borrowed books:", error);
        container.innerHTML = "<p>Error loading borrowed books.</p>";
    }
}



async function initialize() {
    try {
        books = await fetchBooks();
        members = await fetchMembers();
        loans = await fetchLoans();
        
        loadHome();
        updateNavigation();
    } catch (error) {
        console.error('Error initializing application:', error);
    }
}

window.onload = function() {
    initialize();
    
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            document.getElementById('loginBtn').style.display = 'none';
            document.getElementById('signupBtn').style.display = 'none';
            document.getElementById('logoutBtn').style.display = 'block';
            updateNavigation();
        } catch (e) {
            localStorage.removeItem('user');
        }
    }
};