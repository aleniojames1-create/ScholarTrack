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