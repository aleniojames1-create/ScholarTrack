// ============================================================
// SCHOLARTRACK - FRONTEND JAVASCRIPT
// ============================================================


// ------------------------------------------------------------
// 1. GLOBAL VARIABLES
// ------------------------------------------------------------

// Main page container and navigation actions
const main = document.getElementById('main');
const topActions = document.getElementById('top-actions');

// Application data
let me = null;
let scholarships = [];
let applications = [];
let dashboard = {};


// ------------------------------------------------------------
// 2. HELPER FUNCTIONS
// ------------------------------------------------------------

// Format amount into Philippine Peso
const money = (amount) => {
    return '₱' + Number(amount || 0).toLocaleString('en-PH');
};

// Format date into readable format
const date = (value) => {
    if (!value) return '—';

    const formattedDate =
        String(value).length === 10
            ? `${value}T00:00:00`
            : value;

    return new Date(formattedDate).toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};

// Escape special HTML characters for security
const esc = (value) => {
    return String(value ?? '').replace(/[&<>"']/g, (character) => {
        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return entities[character];
    });
};


// ------------------------------------------------------------
// 3. API FUNCTIONS
// ------------------------------------------------------------

// Send requests to the backend server
async function api(url, options = {}) {
    const response = await fetch(url, options);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || 'Request failed.');
    }

    return data;
}


// ------------------------------------------------------------
// 4. NOTIFICATION FUNCTION
// ------------------------------------------------------------

// Display temporary notification messages
function toast(message) {
    const toastElement = document.getElementById('toast');

    if (!toastElement) return;

    toastElement.textContent = message;
    toastElement.classList.add('show');

    setTimeout(() => {
        toastElement.classList.remove('show');
    }, 3000);
}


// ------------------------------------------------------------
// 5. NAVIGATION BAR
// ------------------------------------------------------------

// Update navigation depending on login status
function topbar() {

    if (me) {

        topActions.innerHTML = `
            <div class="top-actions">

                <span class="user-pill">
                    ${esc(me.name)} · ${esc(me.role)}
                </span>

                <button
                    class="btn secondary small"
                    onclick="logout()"
                >
                    Sign out
                </button>

            </div>
        `;

    } else {

        topActions.innerHTML = `
            <div class="top-actions">

                <button
                    class="btn secondary"
                    onclick="showAuth('login')"
                >
                    Sign in
                </button>

                <button
                    class="btn primary"
                    onclick="showAuth('register')"
                >
                    Create account
                </button>

            </div>
        `;
    }
}


// ------------------------------------------------------------
// 6. INITIALIZE APPLICATION
// ------------------------------------------------------------

// Check if the user has an active session
async function init() {

    try {

        const response = await api('/api/me');

        me = response.user;

        topbar();

        if (me) {
            await dashboardPage();
        } else {
            landingPage();
        }

    } catch (error) {

        me = null;
        landingPage();

    }
}


// ------------------------------------------------------------
// 7. LANDING PAGE
// ------------------------------------------------------------

// Display the public homepage and available scholarships
function landingPage() {

    topbar();

    main.innerHTML = `
        <div class="container">

            <section class="hero">

                <div>

                    <div class="eyebrow">
                        A clearer path to your future
                    </div>

                    <h1>
                        Find support. Apply with confidence.
                    </h1>

                    <p>
                        Discover scholarship opportunities,
                        submit your requirements, and follow
                        every application milestone in one
                        organized place.
                    </p>

                    <div style="margin-top: 22px">

                        <button
                            class="btn"
                            style="background: #fff; color: #244a9b"
                            onclick="showAuth('register')"
                        >
                            Get started →
                        </button>

                    </div>

                </div>

                <div class="hero-mark">✦</div>

            </section>


            <div class="section-head">

                <div>
                    <h2>Featured opportunities</h2>

                    <p>
                        Explore scholarships currently
                        listed on ScholarTrack.
                    </p>
                </div>

                <button
                    class="btn secondary"
                    onclick="showAuth('login')"
                >
                    Track an application
                </button>

            </div>


            <div
                id="public-scholarships"
                class="grid"
            ></div>


            <div class="stats">

                <div class="stat">

                    <div class="stat-top">
                        Simple applications
                        <span class="stat-icon">✓</span>
                    </div>

                    <strong>01</strong>

                    <div class="muted">
                        One place for your requirements
                    </div>

                </div>


                <div class="stat">

                    <div class="stat-top">
                        Clear updates
                        <span class="stat-icon">↗</span>
                    </div>

                    <strong>24/7</strong>

                    <div class="muted">
                        Check your status anytime
                    </div>

                </div>


                <div class="stat">

                    <div class="stat-top">
                        Secure access
                        <span class="stat-icon">⌑</span>
                    </div>

                    <strong>Safe</strong>

                    <div class="muted">
                        Personal student accounts
                    </div>

                </div>


                <div class="stat">

                    <div class="stat-top">
                        Opportunities
                        <span class="stat-icon">✦</span>
                    </div>

                    <strong>More</strong>

                    <div class="muted">
                        Discover available support
                    </div>

                </div>

            </div>

        </div>
    `;


    // Fetch and display public scholarships
    api('/api/scholarships')

        .then((list) => {

            scholarships = list;

            const container = document.getElementById(
                'public-scholarships'
            );

            if (!container) return;

            container.innerHTML =
                list.map((scholarship) => {
                    return scholarCard(scholarship, false);
                }).join('') ||
                '<div class="empty">No scholarships posted yet.</div>';

        })

        .catch((error) => {
            toast(error.message);
        });

}


// ------------------------------------------------------------
// 8. LOGIN AND REGISTRATION
// ------------------------------------------------------------

// Display login or registration form
function showAuth(mode) {

    const isLogin = mode === 'login';

    main.innerHTML = `
        <div class="form-card">

            <h1>
                ${isLogin
                    ? 'Welcome back'
                    : 'Create your student account'}
            </h1>

            <p class="sub">
                ${isLogin
                    ? 'Sign in to view your scholarship workspace.'
                    : 'Start discovering scholarships and tracking your applications.'}
            </p>


            <form id="auth-form">

                ${!isLogin ? `

                    <div class="field">

                        <label>Full name</label>

                        <input
                            name="name"
                            required
                            placeholder="Your complete name"
                        >

                    </div>

                ` : ''}


                <div class="field">

                    <label>Email address</label>

                    <input
                        name="email"
                        type="email"
                        required
                        placeholder="you@example.com"
                    >

                </div>


                <div class="field">

                    <label>Password</label>

                    <input
                        name="password"
                        type="password"
                        required
                        placeholder="Enter password"
                        minlength="8"
                    >

                </div>


                ${!isLogin ? `

                    <div class="hint">

                        Use at least 8 characters, including
                        an uppercase letter, a number, and
                        a special character.

                    </div>

                ` : ''}


                <button
                    class="btn primary"
                    type="submit"
                >
                    ${isLogin ? 'Sign in' : 'Create account'}
                </button>

            </form>


            <p class="switch">

                ${isLogin
                    ? 'New to ScholarTrack?'
                    : 'Already have an account?'}

                <span
                    class="link"
                    onclick="showAuth('${isLogin ? 'register' : 'login'}')"
                >
                    ${isLogin
                        ? 'Create an account'
                        : 'Sign in'}
                </span>

            </p>


            <p class="switch">

                <span
                    class="link"
                    onclick="landingPage()"
                >
                    ← Back to opportunities
                </span>

            </p>

        </div>
    `;


    // Handle login and registration submission
    document.getElementById('auth-form').onsubmit =
        async (event) => {

            event.preventDefault();

            const formData = new FormData(event.target);

            const body = Object.fromEntries(formData);

            try {

                const endpoint = isLogin
                    ? '/api/login'
                    : '/api/register';

                const response = await api(endpoint, {

                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify(body)

                });

                me = response.user;

                topbar();

                await dashboardPage();

                toast('Welcome to ScholarTrack!');

            } catch (error) {

                toast(error.message);

            }

        };

}

// ============================================================
// 8.1. ADMIN LOGIN WITH OTP
// ============================================================

function showAdminLogin() {
    main.innerHTML = `
        <div class="form-card">
            <h1>Administrator Login</h1>
            <p class="sub">
                Enter your authorized Gmail address to receive
                your authentication code.
            </p>

            <form id="admin-email-form">
                <div class="field">
                    <label>Authorized Gmail Address</label>
                    <input
                        type="email"
                        id="admin-email"
                        placeholder="admin@gmail.com"
                        required
                    >
                </div>

                <button class="btn primary" type="submit" id="send-otp-btn">
                    Send OTP Code
                </button>
            </form>

            <div id="admin-otp-section" style="display:none; margin-top:25px;">


                <h3>OTP Verification</h3>
                <p class="sub">
                    Enter the 6-digit code sent to your Gmail.
                </p>

                <form id="admin-otp-form">
                    <div class="field">
                        <label>OTP Number</label>
                        <input
                            type="text"
                            id="admin-otp"
                            placeholder="OTP number here"
                            maxlength="6"
                            minlength="6"
                            pattern="[0-9]{6}"
                            inputmode="numeric"
                            autocomplete="one-time-code"
                            required
                        >
                    </div>

                    <button class="btn primary" type="submit">
                        Verify OTP & Login
                    </button>
                </form>

                <button
                    type="button"
                    class="btn"
                    id="resend-admin-otp"
                    style="margin-top:12px;"
                >
                    Resend OTP
                </button>
            </div>

            <p class="switch">
                <span class="link" onclick="landingPage()">
                    ← Back to ScholarTrack
                </span>
            </p>
        </div>
    `;

    const emailForm = document.getElementById('admin-email-form');
    const otpSection = document.getElementById('admin-otp-section');

    async function requestAdminOtp() {
        const email = document.getElementById('admin-email')
            .value.trim().toLowerCase();

        if (!email) {
            toast('Please enter your Gmail address.');
            return;
        }

        try {
            const response = await api('/api/admin/request-otp', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ email })
            });

            toast(response.message || 'OTP sent successfully!');

            // Hide Gmail input and Send OTP button
            emailForm.style.display = 'none';

            // Show OTP input in its place
            otpSection.style.display = 'block';

        } catch (error) {
            toast(error.message);
        }
    }

    emailForm.onsubmit = async event => {
        event.preventDefault();
        await requestAdminOtp();
    };

    document.getElementById('resend-admin-otp').onclick =
        requestAdminOtp;

    document.getElementById('admin-otp-form').onsubmit =
        async event => {
            event.preventDefault();

            const email = document.getElementById('admin-email')
                .value.trim().toLowerCase();

            const otp = document.getElementById('admin-otp')
                .value.trim();

            try {
                const response = await api('/api/admin/verify-otp', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ email, otp })
                });

                me = response.user;

                topbar();
                
                await dashboardPage();

                toast('Administrator login successful!');

            } catch (error) {
                toast(error.message);
            }
        };
}



// ------------------------------------------------------------
// 9. LOGOUT
// ------------------------------------------------------------

// Sign out the currently logged-in user
async function logout() {

    try {

        await api('/api/logout', {
            method: 'POST'
        });

        me = null;

        topbar();

        landingPage();

    } catch (error) {

        toast(error.message);

    }

}
// ============================================================
// START SCHOLARTRACK APPLICATION
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    init();
});
// ============================================================
// 10. DASHBOARD AND DATA
// ============================================================

function stat(label, value, icon) {
    return `
        <div class="stat">
            <div class="stat-top">
                ${esc(label)}
                <span class="stat-icon">${icon}</span>
            </div>
            <strong>${value}</strong>
        </div>
    `;
}

async function loadData() {
    const results = await Promise.all([
        api('/api/scholarships'),
        api('/api/applications'),
        api('/api/dashboard')
    ]);

    scholarships = results[0];
    applications = results[1];
    dashboard = results[2];
}

async function dashboardPage() {
    try {
        await loadData();

        topbar();

        if (me.role === 'admin') {
            adminPage();
        } else {
            studentPage();
        }

    } catch (error) {
        toast(error.message);
    }
}

// ============================================================
// 11. HERO SECTION
// ============================================================

function hero(title, description) {
    return `
        <section class="hero">
            <div>
                <div class="eyebrow">SCHOLARTRACK DASHBOARD</div>
                <h1>${esc(title)}</h1>
                <p>${esc(description)}</p>
            </div>

            <div class="hero-mark">✦</div>
        </section>
    `;
}

// ============================================================
// 12. SCHOLARSHIP CARD
// ============================================================

function scholarCard(s, canApply = true) {

    const alreadyApplied = applications.some(
        a => Number(a.scholarshipId) === Number(s.id)
    );

    return `
        <article
            class="card scholarship"
            data-search="${esc(
                `${s.title} ${s.provider} ${s.level} ${s.description}`
                    .toLowerCase()
            )}"
        >

            <div class="card-top">
                <span class="tag">${esc(s.level || 'College')}</span>

                <span class="amount">
                    ${money(s.amount)}
                </span>
            </div>

            <h3>${esc(s.title)}</h3>

            <div class="provider">
                ${esc(s.provider)}
            </div>

            <p>${esc(s.description)}</p>

            <div class="meta">
                <span>📅 Deadline: ${date(s.deadline)}</span>
                <span>🎓 GPA: ${esc(s.gpa || 0)}+</span>
            </div>

            ${
                canApply
                    ? alreadyApplied
                        ? `<button class="btn secondary" disabled>
                               Already Applied
                           </button>`
                        : `<button class="btn primary"
                               onclick="openApply(${Number(s.id)})">
                               Apply Now →
                           </button>`
                    : ''
            }

        </article>
    `;
}

// ============================================================
// 13. STUDENT DASHBOARD
// ============================================================

function studentPage() {

    main.innerHTML = `
        <div class="container">

            ${hero(
                `Welcome, ${me.name}!`,
                'Discover scholarships and monitor your applications.'
            )}

            <div class="stats">

                ${stat(
                    'Available Scholarships',
                    dashboard.scholarships,
                    '✦'
                )}

                ${stat(
                    'My Applications',
                    dashboard.applications,
                    '📝'
                )}

                ${stat(
                    'Under Review',
                    dashboard.pending,
                    '⌛'
                )}

                ${stat(
                    'Approved',
                    dashboard.approved,
                    '✓'
                )}

            </div>

            <div class="section-head">
                <div>
                    <h2>Available Scholarships</h2>
                    <p>Find opportunities that match your goals.</p>
                </div>
            </div>

            <div class="toolbar">
                <input
                    id="search"
                    class="search"
                    type="search"
                    placeholder="Search scholarships..."
                    oninput="filterScholarships()"
                >
            </div>

            <div class="grid" id="student-scholarships">
                ${
                    scholarships.map(s => scholarCard(s)).join('')
                    || '<div class="empty">No scholarships available.</div>'
                }
            </div>

            <div class="section-head">
                <div>
                    <h2>My Applications</h2>
                    <p>Track your scholarship application status.</p>
                </div>
            </div>

            <div class="panel">
                <div class="table-wrap" id="student-applications">
                    ${applicationTable(applications, false)}
                </div>
            </div>

        </div>
    `;
}


// ============================================================
// 14. SCHOLARSHIP SEARCH FILTER
// ============================================================

function filterScholarships() {

    const search = document
        .getElementById('search')
        .value
        .toLowerCase();

    document.querySelectorAll('.scholarship').forEach(card => {

        const text = card.dataset.search || '';

        card.style.display = text.includes(search)
            ? 'flex'
            : 'none';

    });
}


// ============================================================
// 15. APPLICATION TABLE
// ============================================================

function applicationTable(list, isAdmin = false) {

    if (!list.length) {
        return `
            <div class="empty">
                <div class="empty-icon">📝</div>
                No applications found.
            </div>
        `;
    }

    return `
        <table class="table">

            <thead>
                <tr>
                    ${isAdmin ? '<th>Student</th>' : ''}
                    <th>Scholarship</th>
                    ${isAdmin ? '<th>Email</th>' : '<th>Submitted</th>'}
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>

            <tbody>

                ${list.map(a => {

                    const statusClass = String(a.status || 'Pending')
                        .replace(/\s+/g, '-');

                    return `
                        <tr>

                            ${
                                isAdmin
                                    ? `<td>${esc(a.student || a.studentName)}</td>`
                                    : ''
                            }

                            <td>
                                ${esc(a.scholarshipTitle)}
                            </td>

                            <td>
                                ${
                                    isAdmin
                                        ? esc(a.email || '')
                                        : date(a.submittedAt)
                                }
                            </td>

                            <td>
                                <span class="status ${statusClass}">
                                    ${esc(a.status)}
                                </span>
                            </td>

                            <td>
                                <button
                                    class="btn secondary small"
                                    onclick="viewApplication(${Number(a.id)})"
                                >
                                    View
                                </button>

                                ${
                                    isAdmin
                                        ? `<button
                                            class="btn primary small"
                                            onclick="reviewApplication(${Number(a.id)})"
                                          >
                                            Review
                                          </button>`
                                        : ''
                                }

                            </td>

                        </tr>
                    `;

                }).join('')}

            </tbody>

        </table>
    `;
}


// ============================================================
// 16. ADMIN DASHBOARD
// ============================================================

function adminPage() {

    main.innerHTML = `
        <div class="container">

            ${hero(
                'Administrator Dashboard',
                'Manage scholarship opportunities and review student applications.'
            )}

            <div class="stats">

                ${stat(
                    'Total Scholarships',
                    dashboard.scholarships,
                    '✦'
                )}

                ${stat(
                    'Total Applications',
                    dashboard.applications,
                    '📝'
                )}

                ${stat(
                    'Pending Reviews',
                    dashboard.pending,
                    '⌛'
                )}

                ${stat(
                    'Registered Students',
                    dashboard.students,
                    '👥'
                )}

            </div>

            <div class="section-head">
                <div>
                    <h2>Scholarship Management</h2>
                    <p>Create and manage scholarship opportunities.</p>
                </div>

                <button
                    class="btn primary"
                    onclick="scholarshipModal()"
                >
                    + Add Scholarship
                </button>
            </div>

            <div class="grid">

                ${
                    scholarships.map(s => `
                        <article class="card">

                            <div class="card-top">
                                <span class="tag">
                                    ${esc(s.level)}
                                </span>

                                <span class="amount">
                                    ${money(s.amount)}
                                </span>
                            </div>

                            <h3>${esc(s.title)}</h3>

                            <div class="provider">
                                ${esc(s.provider)}
                            </div>

                            <p>${esc(s.description)}</p>

                            <div class="meta">
                                <span>Deadline: ${date(s.deadline)}</span>
                            </div>

                            <button
                                class="btn danger"
                                onclick="deleteScholarship(${Number(s.id)})"
                            >
                                Delete Scholarship
                            </button>

                        </article>
                    `).join('')
                    || '<div class="empty">No scholarships posted.</div>'
                }

            </div>

            <div class="section-head">
                <div>
                    <h2>Student Applications</h2>
                    <p>Review and update application statuses.</p>
                </div>

                <select
                    id="status-filter"
                    class="search"
                    onchange="filterApps()"
                >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            <div class="panel">
                <div class="table-wrap" id="admin-apps">
                    ${applicationTable(applications, true)}
                </div>
            </div>

        </div>
    `;
}

// ============================================================
// 17. APPLICATION STATUS FILTER
// ============================================================

function filterApps() {

    const value = document.getElementById('status-filter').value;

    const filtered = applications.filter(a => {
        return !value || a.status === value;
    });

    document.getElementById('admin-apps').innerHTML =
        applicationTable(filtered, true);
}


// ============================================================
// 18. MODAL FUNCTIONS
// ============================================================

function modal(content) {

    closeModal();

    document.body.insertAdjacentHTML(
        'beforeend',
        `
            <div
                class="modal-backdrop"
                onclick="if(event.target === this) closeModal()"
            >
                <div class="modal">
                    ${content}
                </div>
            </div>
        `
    );
}

function closeModal() {
    document.querySelector('.modal-backdrop')?.remove();
}

// ============================================================
// 19. APPLY FOR SCHOLARSHIP
// ============================================================

function openApply(id) {

    const scholarship = scholarships.find(
        s => Number(s.id) === Number(id)
    );

    if (!scholarship) return;

    modal(`
        <div class="modal-head">
            <h2>Scholarship Application</h2>
            <button class="close" onclick="closeModal()">×</button>
        </div>

        <p class="muted">
            ${esc(scholarship.title)}
        </p>

        <form id="apply-form">

            <input
                type="hidden"
                name="scholarshipId"
                value="${Number(id)}"
            >

            <div class="field">
                <label>Student Name</label>
                <input
                    name="studentName"
                    value="${esc(me.name)}"
                    required
                >
            </div>

            <div class="field">
                <label>Course</label>
                <input
                    name="course"
                    placeholder="Enter your course"
                    required
                >
            </div>

            <div class="field">
                <label>Year Level</label>
                <select name="yearLevel" required>
                    <option value="">Select year level</option>
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                    <option>5th Year</option>
                </select>
            </div>

            <div class="field">
                <label>GPA</label>
                <input
                    type="number"
                    name="gpa"
                    min="0"
                    max="100"
                    step="0.01"
                    required
                >
            </div>

            <div class="field">
                <label>Supporting Documents</label>
                <input
                    type="file"
                    name="documents"
                    accept=".pdf,.png,.jpg,.jpeg"
                    multiple
                >
                <div class="hint">
                    PDF, PNG, JPG, or JPEG. Maximum 5 MB per file.
                </div>
            </div>

            <button class="btn primary" type="submit">
                Submit Application
            </button>

        </form>
    `);

    document.getElementById('apply-form').onsubmit = async event => {

        event.preventDefault();

        const formData = new FormData(event.target);

        try {

            await api('/api/applications', {
                method: 'POST',
                body: formData
            });

            closeModal();

            await dashboardPage();

            toast('Your application was submitted successfully.');

        } catch (error) {
            toast(error.message);
        }

    };
}


// ============================================================
// 20. VIEW APPLICATION
// ============================================================

function viewApplication(id) {

    const application = applications.find(
        a => Number(a.id) === Number(id)
    );

    if (!application) return;

    const documents = application.documents || [];

    modal(`
        <div class="modal-head">
            <h2>Application Details</h2>
            <button class="close" onclick="closeModal()">×</button>
        </div>

        <div class="field">
            <label>Student Name</label>
            <p>${esc(application.student || application.studentName)}</p>
        </div>

        <div class="field">
            <label>Scholarship</label>
            <p>${esc(application.scholarshipTitle)}</p>
        </div>

        <div class="field">
            <label>Course</label>
            <p>${esc(application.course)}</p>
        </div>

        <div class="field">
            <label>Year Level</label>
            <p>${esc(application.yearLevel)}</p>
        </div>

        <div class="field">
            <label>GPA</label>
            <p>${esc(application.gpa)}</p>
        </div>

        <div class="field">
            <label>Application Status</label>
            <span class="status ${
                String(application.status).replace(/\s+/g, '-')
            }">
                ${esc(application.status)}
            </span>
        </div>

        <div class="field">
            <label>Admin Note</label>
            <p>${esc(application.adminNote || 'No remarks yet.')}</p>
        </div>

        <div class="field">
            <label>Submitted Documents</label>

            <div class="document-list">
                ${
                    documents.length
                        ? documents.map(doc => `
                            <a
                                href="${esc(doc.url)}"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                ${esc(doc.name)}
                            </a>
                        `).join('')
                        : '<p class="muted">No documents submitted.</p>'
                }
            </div>
        </div>
    `);
}

// ============================================================
// 21. ADMIN APPLICATION REVIEW
// ============================================================

function reviewApplication(id) {

    const application = applications.find(
        a => Number(a.id) === Number(id)
    );

    if (!application) return;

    modal(`
        <div class="modal-head">
            <h2>Review Application</h2>
            <button class="close" onclick="closeModal()">×</button>
        </div>

        <p class="muted">
            ${esc(application.student || application.studentName)}
        </p>

        <form id="review-form">

            <div class="field">
                <label>Application Status</label>

                <select name="status" required>
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            <div class="field">
                <label>Administrator Remarks</label>

                <textarea
                    name="adminNote"
                    maxlength="500"
                    placeholder="Write your remarks..."
                >${esc(application.adminNote || '')}</textarea>
            </div>

            <button class="btn primary" type="submit">
                Save Review
            </button>

        </form>
    `);

    document.getElementById('review-form').elements.status.value =
        application.status;

    document.getElementById('review-form').onsubmit = async event => {

        event.preventDefault();

        const body = Object.fromEntries(
            new FormData(event.target)
        );

        try {

            await api(`/api/applications/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            closeModal();

            await dashboardPage();

            toast('Application review saved.');

        } catch (error) {
            toast(error.message);
        }

    };
}


// ============================================================
// 22. ADD SCHOLARSHIP
// ============================================================

function scholarshipModal() {

    modal(`
        <div class="modal-head">
            <h2>Add Scholarship</h2>
            <button class="close" onclick="closeModal()">×</button>
        </div>

        <form id="sch-form">

            <div class="field">
                <label>Scholarship Title</label>
                <input name="title" required>
            </div>

            <div class="field">
                <label>Provider</label>
                <input name="provider" required>
            </div>

            <div class="field">
                <label>Amount (PHP)</label>
                <input type="number" name="amount" min="1" required>
            </div>

            <div class="field">
                <label>Education Level</label>
                <select name="level">
                    <option>College</option>
                    <option>Senior High School</option>
                    <option>Junior High School</option>
                    <option>Graduate Studies</option>
                </select>
            </div>

            <div class="field">
                <label>Application Deadline</label>
                <input type="date" name="deadline" required>
            </div>

            <div class="field">
                <label>Minimum GPA</label>
                <input type="number" name="gpa" min="0" max="100">
            </div>

            <div class="field">
                <label>Description</label>
                <textarea name="description" required></textarea>
            </div>

            <div class="field">
                <label>Requirements</label>
                <textarea name="requirements"></textarea>
            </div>

            <button class="btn primary" type="submit">
                Publish Scholarship
            </button>

        </form>
    `);

    document.getElementById('sch-form').onsubmit = async event => {

        event.preventDefault();

        const body = Object.fromEntries(
            new FormData(event.target)
        );

        try {

            await api('/api/scholarships', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            closeModal();

            await dashboardPage();

            toast('Scholarship published.');

        } catch (error) {
            toast(error.message);
        }

    };
}


// ============================================================
// 23. DELETE SCHOLARSHIP
// ============================================================

async function deleteScholarship(id) {

    if (!confirm('Remove this scholarship listing?')) {
        return;
    }

    try {

        await api(`/api/scholarships/${id}`, {
            method: 'DELETE'
        });

        await dashboardPage();

        toast('Scholarship removed.');

    } catch (error) {
        toast(error.message);
    }
}

// ============================================================
// 24. START APPLICATION
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    init();
});

// ============================================================
// 25. HIDDEN ADMIN PORTAL - 5 CLICKS
// ============================================================

function initializeAdminShortcut() {

    const adminLogo = document.getElementById('secret-admin-logo');

    if (!adminLogo) return;

    let clickCount = 0;
    let clickTimer;

    adminLogo.addEventListener('click', async event => {

        event.preventDefault();

        clickCount++;

        clearTimeout(clickTimer);

        clickTimer = setTimeout(() => {
            clickCount = 0;
        }, 2000);

        if (clickCount !== 5) return;

        clickCount = 0;
        clearTimeout(clickTimer);

        try {

            const response = await api('/api/me');

            me = response.user;

            if (me && me.role === 'admin') {

                toast('Welcome back, Administrator!');

                await dashboardPage();

            } else {

                me = null;
                showAdminLogin();

            }

        } catch (error) {

            me = null;
            showAdminLogin();

        }
    });
}

// ============================================================
// START SCHOLARTRACK APPLICATION
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

    initializeAdminShortcut();

    init();

});