document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. HEADER SCROLL EFFECT & MOBILE MENU
    // ==========================================
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('open');
        mobileNav.classList.toggle('open');
        // Prevent body scrolling when menu is open
        document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : 'auto';
    });

    // Close menu when clicking a link
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('open');
            mobileNav.classList.remove('open');
            document.body.style.overflow = 'auto';
        });
    });


    // ==========================================
    // 2. ACTIVE NAVIGATION SCROLL SPY
    // ==========================================
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });


    // ==========================================
    // 3. STATE CARDS QUICK ACTION
    // ==========================================
    const stateCards = document.querySelectorAll('.quicklink-card');
    const routeSelector = document.getElementById('route-selector');
    const bookingSection = document.getElementById('booking');

    stateCards.forEach(card => {
        card.addEventListener('click', () => {
            const selectedState = card.getAttribute('data-state');
            
            // Set value in form selector
            if (routeSelector) {
                routeSelector.value = selectedState;
            }
            
            // Smooth scroll to booking form
            bookingSection.scrollIntoView({ behavior: 'smooth' });

            // Visual feedback on selector
            routeSelector.parentElement.classList.add('highlight-pulse');
            setTimeout(() => {
                routeSelector.parentElement.classList.remove('highlight-pulse');
            }, 1000);
        });
    });


    // ==========================================
    // 4. DATE PICKER RESTRICTION (FUTURE ONLY)
    // ==========================================
    const dateInput = document.getElementById('travel-date');
    if (dateInput) {
        // Set minimum selectable date-time to now
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        const minDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
        dateInput.min = minDateTime;
    }


    // ==========================================
    // 5. FORM SUBMISSION TO WHATSAPP
    // ==========================================
    const bookingForm = document.getElementById('booking-form');
    
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Fetch Form values
            const name = document.getElementById('cust-name').value.trim();
            const phone = document.getElementById('cust-phone').value.trim();
            const fromLoc = document.getElementById('from-loc').value.trim();
            const toLoc = document.getElementById('to-loc').value.trim();
            const dateTimeRaw = document.getElementById('travel-date').value;
            const passengers = document.getElementById('passenger-count').value;
            const route = routeSelector.value;
            const vehicle = document.getElementById('vehicle-selector').value;
            const requirements = document.getElementById('special-req').value.trim() || 'None';

            // Format DateTime nicely (e.g. "May 23, 2026 at 10:15 PM")
            let formattedDate = dateTimeRaw;
            try {
                const dateObj = new Date(dateTimeRaw);
                const options = { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric', 
                    hour: 'numeric', 
                    minute: '2-digit', 
                    hour12: true 
                };
                formattedDate = dateObj.toLocaleDateString('en-US', options);
            } catch (err) {
                console.error("Date formatting failed", err);
            }

            // Create structured WhatsApp message template
            const message = 
`👑 *RAJA TRAVELS BOOKING* 👑
---------------------------------------
👤 *Name:* ${name}
📞 *Phone:* ${phone}
📍 *From:* ${fromLoc}
🏁 *To:* ${toLoc}
📅 *Date & Time:* ${formattedDate}
👥 *Passengers:* ${passengers}
🗺️ *State Route:* ${route}
🚗 *Vehicle Type:* ${vehicle}
📝 *Special Details:* ${requirements}
---------------------------------------
🚩 _Safe Journey, Our Promise_`;

            // WhatsApp link config
            const whatsappNumber = '918074358925'; // WhatsApp Phone with country code (91 = India)
            const encodedMessage = encodeURIComponent(message);
            const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

            // Create submit animation feedback
            const submitBtn = document.getElementById('submit-booking-btn');
            const originalBtnContent = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.8';
            submitBtn.innerHTML = `
                <svg class="animate-spin" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" style="animation: spin 1s linear infinite; margin-right: 8px;">
                    <circle cx="12" cy="12" r="10" opacity="0.25"></circle>
                    <path d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                </svg>
                Connecting to WhatsApp...
            `;

            // Redirect to WhatsApp after brief delay (1 second) for styling transition
            setTimeout(() => {
                window.open(whatsappURL, '_blank');
                
                // Reset button after redirect
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
                submitBtn.innerHTML = originalBtnContent;
                
                // Optional: reset form after success
                bookingForm.reset();
            }, 1000);
        });
    }

    // ==========================================
    // 6. TOAST NOTIFICATION HELPER
    // ==========================================
    function showToast(msg) {
        // Remove existing toast if any
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) {
            existingToast.remove();
        }

        // Create toast element
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.innerHTML = msg;
        document.body.appendChild(toast);

        // Trigger transition
        setTimeout(() => {
            toast.classList.add('show');
        }, 50);

        // Hide and remove toast after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, 3000);
    }

    // ==========================================
    // 7. CALL BUTTONS FALLBACK FOR DESKTOP
    // ==========================================
    const callButtons = document.querySelectorAll('a[href^="tel:"]');
    callButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const telHref = btn.getAttribute('href');
            const rawNumber = telHref.replace('tel:', '');
            
            // Detect if mobile browser
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            
            if (!isMobile) {
                // Prevent opening blank browser tabs/windows on desktop sandboxes
                e.preventDefault();
                
                // Copy number to clipboard for convenience
                navigator.clipboard.writeText(rawNumber).then(() => {
                    showToast(`📋 +91 ${rawNumber} copied! Requesting system call app...`);
                }).catch(() => {
                    showToast(`📞 Dialing: +91 ${rawNumber}`);
                });
                
                // standard desktop tel link handling via hidden iframe to prevent blank pages
                const dialerFrame = document.createElement('iframe');
                dialerFrame.style.display = 'none';
                dialerFrame.src = telHref;
                document.body.appendChild(dialerFrame);
                setTimeout(() => { dialerFrame.remove(); }, 800);
            } else {
                // On mobile, let default trigger but show brief toast
                showToast(`📞 Opening Dialer for +91 ${rawNumber}...`);
            }
        });
    });
});

// Add extra CSS styles dynamically for selector pulse feedback, button spinner, and toast notifications
const dynamicStyles = document.createElement('style');
dynamicStyles.innerHTML = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    .highlight-pulse {
        animation: selectorPulse 1s ease-in-out;
    }
    @keyframes selectorPulse {
        0% { box-shadow: 0 0 0 0px rgba(229, 169, 59, 0); }
        50% { box-shadow: 0 0 0 8px rgba(229, 169, 59, 0.4); border-color: var(--primary-gold); }
        100% { box-shadow: 0 0 0 0px rgba(229, 169, 59, 0); }
    }
    
    /* Premium Glassmorphic Toast */
    .toast-notification {
        position: fixed;
        bottom: 2.5rem;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: rgba(18, 18, 23, 0.95);
        border: 1px solid var(--primary-gold);
        color: #ffffff;
        padding: 0.9rem 1.8rem;
        border-radius: 50px;
        font-family: var(--font-heading);
        font-weight: 600;
        font-size: 0.95rem;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px rgba(229, 169, 59, 0.15);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        z-index: 2000;
        opacity: 0;
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s ease;
        pointer-events: none;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        text-align: center;
    }
    .toast-notification.show {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
    }
`;
document.head.appendChild(dynamicStyles);
