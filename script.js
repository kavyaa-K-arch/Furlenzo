/* ==========================================================================
   FURLENZO - GLOBAL JAVASCRIPT
   Handles Cart, Auth Simulation, Modals, and UI Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let cart = JSON.parse(localStorage.getItem('furlenzo_cart')) || [];
    let currentUser = JSON.parse(localStorage.getItem('furlenzo_user')) || null;
    let orders = JSON.parse(localStorage.getItem('furlenzo_orders')) || [];

    // --- DOM Elements ---
    const cartIconBtn = document.getElementById('cart-icon-btn');
    const accountIconBtn = document.getElementById('account-icon-btn');
    const cartCount = document.getElementById('cart-count');
    
    // Modals
    const overlay = document.getElementById('modal-overlay');
    const miniCartModal = document.getElementById('mini-cart-modal');
    const authModal = document.getElementById('auth-modal');
    const accountDropdown = document.getElementById('account-dropdown');
    
    // Close Buttons
    const closeModals = document.querySelectorAll('.close-modal');

    // --- Utility: Formatting ---
    const formatINR = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    // --- Modal Logic ---
    const openModal = (modal) => {
        overlay.classList.add('active');
        modal.classList.add('active');
        // Close account dropdown if open
        if(accountDropdown) accountDropdown.classList.remove('active');
    };

    const closeAllModals = () => {
        overlay.classList.remove('active');
        if(miniCartModal) miniCartModal.classList.remove('active');
        if(authModal) authModal.classList.remove('active');
        if(accountDropdown) accountDropdown.classList.remove('active');
    };

    if (overlay) overlay.addEventListener('click', closeAllModals);
    closeModals.forEach(btn => btn.addEventListener('click', closeAllModals));

    // --- Cart Logic ---
    const updateCartCount = () => {
        if(cartCount) {
            const count = cart.reduce((total, item) => total + item.quantity, 0);
            cartCount.textContent = count;
            cartCount.style.display = count > 0 ? 'flex' : 'none';
        }
    };

    const saveCart = () => {
        localStorage.setItem('furlenzo_cart', JSON.stringify(cart));
        updateCartCount();
        renderMiniCart();
    };

    const addToCart = (product) => {
        const existingItem = cart.find(item => item.id === product.id && item.color === product.color && item.wood === product.wood);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        saveCart();
        openModal(miniCartModal);
    };

    const removeFromCart = (index) => {
        cart.splice(index, 1);
        saveCart();
    };

    const renderMiniCart = () => {
        const container = document.getElementById('mini-cart-items-container');
        if (!container) return;

        container.innerHTML = '';
        let subtotal = 0;

        if (cart.length === 0) {
            container.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            cart.forEach((item, index) => {
                subtotal += item.price * item.quantity;
                const itemEl = document.createElement('div');
                itemEl.className = 'mini-cart-item';
                itemEl.innerHTML = `
                    <img src="${item.image}" alt="${item.title}">
                    <div>
                        <h4>${item.title}</h4>
                        <p style="font-size: 0.8rem; color: var(--secondary-brown)">${item.wood} | ${item.color}</p>
                        <p>${formatINR(item.price)} x ${item.quantity}</p>
                        <button onclick="window.removeFromCart(${index})" style="background:none;border:none;color:var(--error-red);cursor:pointer;font-size:0.8rem;margin-top:5px;">Remove</button>
                    </div>
                `;
                container.appendChild(itemEl);
            });
        }
        
        const totalEl = document.getElementById('mini-cart-total');
        if(totalEl) totalEl.textContent = `Subtotal: ${formatINR(subtotal)}`;
    };

    // Expose for inline onclick handlers
    window.removeFromCart = removeFromCart;
    window.addToCart = addToCart;
    window.formatINR = formatINR;

    // --- Auth Logic ---
    const updateAuthUI = () => {
        // If we are on orders page and not logged in, redirect to home
        if (window.location.pathname.includes('orders.html') && !currentUser) {
            window.location.href = 'index.html';
        }
    };

    const handleAuthIconClick = (e) => {
        e.stopPropagation(); // prevent document click from closing it immediately
        if (currentUser) {
            accountDropdown.classList.toggle('active');
        } else {
            openModal(authModal);
        }
    };

    if (accountIconBtn) {
        accountIconBtn.addEventListener('click', handleAuthIconClick);
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        if(accountDropdown) accountDropdown.classList.remove('active');
    });
    if(accountDropdown) {
        accountDropdown.addEventListener('click', (e) => e.stopPropagation());
    }

    // Handle Login/Signup Form Submission (Simulation)
    const authForm = document.getElementById('auth-form');
    if (authForm) {
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('auth-email').value;
            // Simple simulation: log them in with email
            currentUser = { email: email, name: email.split('@')[0] };
            localStorage.setItem('furlenzo_user', JSON.stringify(currentUser));
            closeAllModals();
            alert(`Welcome, ${currentUser.name}!`);
            updateAuthUI();
        });
    }

    // Logout
    window.logout = () => {
        currentUser = null;
        localStorage.removeItem('furlenzo_user');
        accountDropdown.classList.remove('active');
        alert("Logged out successfully.");
        updateAuthUI();
    };


    // --- Mobile Menu ---
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    if(hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // --- Initialization ---
    updateCartCount();
    renderMiniCart();
    updateAuthUI();
});
