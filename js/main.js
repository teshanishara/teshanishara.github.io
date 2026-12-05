/* ==========================================================================
   GEOPHOENIX APPLICATION ENTRY POINT (MAIN MODULE)
   Supports Multi-Page Architecture, Analytics, Interactions & Forms
   ========================================================================== */

import { initAnalytics } from './analytics-config.js';

// --------------------------------------------------------------------------
// ANALYTICS & CONVERSION EVENT TRACKING (GA4 / GTM - Zero PII)
// --------------------------------------------------------------------------
export function trackConversion(eventName, eventParams = {}) {
    if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, eventParams);
    } else if (window.dataLayer && Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: eventName, ...eventParams });
    }
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        console.debug(`[Analytics Event] ${eventName}`, eventParams);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 0. Initialize Analytics if GA4 Measurement ID is configured
    initAnalytics();

    const pathname = window.location.pathname || '/';
    if (pathname.startsWith('/services/') && pathname !== '/services/') {
        trackConversion('service_page_view', { service_path: pathname });
    } else if (pathname.startsWith('/projects/') && pathname !== '/projects/') {
        trackConversion('case_study_view', { case_study_path: pathname });
    }

    // 1. Dynamically load Visual Canvas / Globe only on pages that need it
    const globeCanvas = document.getElementById('globe-canvas');
    const particlesCanvas = document.getElementById('particles-canvas') || document.getElementById('data-canvas');
    const scrollBubblesEl = document.querySelector('.scroll-bubbles-container');

    if (globeCanvas || particlesCanvas || scrollBubblesEl) {
        const scheduleVisuals = window.requestIdleCallback || ((cb) => setTimeout(cb, 120));
        scheduleVisuals(() => {
            import('./particles.js')
                .then(({ initParticles, initGlobe, initScrollBubbles }) => {
                    if (particlesCanvas) {
                        try { initParticles(); } catch (e) { console.warn('Particles init skipped', e); }
                    }
                    if (globeCanvas) {
                        try { initGlobe(); } catch (e) { console.warn('Globe init skipped', e); }
                    }
                    if (scrollBubblesEl) {
                        try { initScrollBubbles(); } catch (e) { console.warn('Scroll bubbles init skipped', e); }
                    }
                })
                .catch((e) => console.warn('Visual module load skipped', e));
        }, { timeout: 600 });
    }

    // 2. Sticky Header scroll effect
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 30) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }, { passive: true });
    }

    // 3. Mobile responsive Hamburger Menu & Dropdown
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link:not(.has-dropdown)');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const isActive = hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    const dropdownToggles = document.querySelectorAll('.nav-item-dropdown > .has-dropdown');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            if (window.innerWidth <= 960) {
                e.preventDefault();
                const parent = toggle.closest('.nav-item-dropdown');
                if (parent) {
                    const isOpen = parent.classList.toggle('mobile-open');
                    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                }
            }
        });
    });

    // 4. Scroll Reveal Animations (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (revealElements.length > 0 && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { root: null, rootMargin: '0px', threshold: 0.1 });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('revealed'));
    }

    // 5. In-Page Smooth Scroll for Anchor Links
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && href.length > 1) {
            const targetEl = document.querySelector(href);
            if (targetEl) {
                e.preventDefault();
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                if (hamburger && navMenu) {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                    hamburger.setAttribute('aria-expanded', 'false');
                }
            }
        }
    });

    // 6. Stats Count-Up Animation
    const statsSection = document.querySelector('.stats-dashboard-panel') || document.querySelector('.stat-dashboard') || document.querySelector('.about-bento') || document.querySelector('.stats-section');
    const counters = document.querySelectorAll('.counter');
    const floatCounters = document.querySelectorAll('.counter-float');
    let countersAnimated = false;

    const startCounters = () => {
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target') || 0;
            if (target <= 0) return;
            const duration = 1200;
            const stepTime = Math.max(Math.floor(duration / target), 15);
            let current = 0;
            const timer = setInterval(() => {
                current += Math.ceil(target / 40);
                if (current >= target) {
                    counter.innerText = target;
                    clearInterval(timer);
                } else {
                    counter.innerText = current;
                }
            }, stepTime);
        });

        floatCounters.forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-target')) || 0;
            if (target <= 0) return;
            const duration = 1200;
            const steps = 30;
            const increment = target / steps;
            let current = 0;
            let count = 0;
            const timer = setInterval(() => {
                current += increment;
                count++;
                if (count >= steps) {
                    counter.innerText = target.toFixed(1);
                    clearInterval(timer);
                } else {
                    counter.innerText = current.toFixed(1);
                }
            }, duration / steps);
        });
    };

    if (statsSection && 'IntersectionObserver' in window) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersAnimated) {
                    startCounters();
                    countersAnimated = true;
                }
            });
        }, { threshold: 0.2 });
        statsObserver.observe(statsSection);
    } else if (counters.length > 0) {
        counters.forEach(c => { const t = c.getAttribute('data-target'); if (t) c.innerText = t; });
        floatCounters.forEach(c => { const t = c.getAttribute('data-target'); if (t) c.innerText = t; });
    }

    // 7. Interactive FAQ Accordion with ARIA state
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(btn => {
        btn.setAttribute('aria-expanded', btn.closest('.faq-item')?.classList.contains('open') ? 'true' : 'false');
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            if (!item) return;
            const isCurrentlyOpen = item.classList.contains('open');

            const parentList = item.closest('.faq-list');
            if (parentList) {
                parentList.querySelectorAll('.faq-item').forEach(el => {
                    el.classList.remove('open');
                    const qBtn = el.querySelector('.faq-question');
                    if (qBtn) qBtn.setAttribute('aria-expanded', 'false');
                });
            }

            if (!isCurrentlyOpen) {
                item.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
                trackConversion('faq_expand', { question: btn.innerText.trim().slice(0, 100) });
            }
        });
    });

    // 8. Project Portfolio Filter (Projects Page)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                const filterValue = button.getAttribute('data-filter');
                trackConversion('portfolio_filter', { filter_category: filterValue });

                projectCards.forEach(card => {
                    if (filterValue === 'all') {
                        card.style.display = 'block';
                        setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'scale(1)'; }, 30);
                    } else {
                        const categories = (card.getAttribute('data-category') || '').split(',');
                        if (categories.includes(filterValue)) {
                            card.style.display = 'block';
                            setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'scale(1)'; }, 30);
                        } else {
                            card.style.opacity = '0';
                            card.style.transform = 'scale(0.96)';
                            setTimeout(() => { card.style.display = 'none'; }, 200);
                        }
                    }
                });
            });
        });
    }

    // 9. Lightbox Modal for Map Visualizations
    const modal = document.getElementById('portfolio-modal') || document.getElementById('geo-image-modal');
    const modalImg = document.getElementById('modal-img');
    const captionText = document.getElementById('modal-caption');
    const closeBtn = document.getElementById('close-modal');

    function openModal(src, title) {
        if (!modal || !modalImg) return;
        modal.style.display = 'block';
        modalImg.removeAttribute('width');
        modalImg.removeAttribute('height');
        modalImg.src = src;
        if (captionText) captionText.innerText = title || 'GeoPhoenix Spatial Deliverable';
        document.body.style.overflow = 'hidden';
        trackConversion('portfolio_map_zoom', { deliverable_title: (title || 'Spatial Map').slice(0, 100) });
        if (closeBtn && typeof closeBtn.focus === 'function') {
            closeBtn.focus();
        }
    }

    function closeModal() {
        if (!modal) return;
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    if (modal && closeBtn) {
        document.querySelectorAll('.project-image-wrap').forEach(wrap => {
            wrap.addEventListener('click', () => {
                const img = wrap.querySelector('img');
                const title = wrap.closest('.project-card')?.querySelector('h2, h3, h4')?.innerText;
                if (img) openModal(img.src, title);
            });
        });

        document.querySelectorAll('.case-card-img-wrap').forEach(wrap => {
            wrap.addEventListener('click', () => {
                const img = wrap.querySelector('img');
                const title = wrap.closest('.case-card')?.querySelector('.case-title')?.innerText;
                if (img) openModal(img.src, title);
            });
        });

        document.querySelectorAll('.case-figure img').forEach(img => {
            img.addEventListener('click', () => {
                const fig = img.closest('.case-figure');
                const cap = fig?.querySelector('figcaption')?.innerText || img.alt;
                openModal(img.src, cap);
            });
        });

        closeBtn.addEventListener('click', closeModal);

        window.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                closeModal();
            }
        });
    }

    // 10. Service-Specific RFQ Pre-Selection via ?service= URL Parameter
    const urlParams = new URLSearchParams(window.location.search);
    const serviceParam = (urlParams.get('service') || '').toLowerCase();
    if (serviceParam) {
        const serviceMap = {
            'gis-mapping': 'GIS Mapping & Cartography',
            'remote-sensing': 'Satellite Remote Sensing',
            'spatial-analysis': 'Spatial Analysis & Geostatistics',
            'environmental-gis': 'Environmental & Coastal GIS',
            'gis-automation': 'Python GIS Automation',
            'academic-research': 'Academic Research Support'
        };
        const homeServiceMap = {
            'gis-mapping': 'GIS Mapping & Cartography',
            'remote-sensing': 'Remote Sensing & Satellite Analytics',
            'spatial-analysis': 'Spatial Analysis & Geostatistics',
            'environmental-gis': 'Environmental & Coastal GIS',
            'gis-automation': 'Python GIS Automation'
        };
        const rfqSelect = document.getElementById('rfq-category');
        if (rfqSelect && serviceMap[serviceParam]) {
            rfqSelect.value = serviceMap[serviceParam];
        }
        const homeSelect = document.getElementById('home-service');
        if (homeSelect && homeServiceMap[serviceParam]) {
            homeSelect.value = homeServiceMap[serviceParam];
        }
    }

    // 11. Contact Forms & RFQ Submission Handling (Web3Forms AJAX + Honest Validation)
    const forms = document.querySelectorAll('form.contact-form, form.rfq-form, #portfolio-contact-form');
    forms.forEach(form => {
        let formStarted = false;
        form.addEventListener('focusin', () => {
            if (!formStarted) {
                formStarted = true;
                trackConversion('form_start', { form_id: form.id || 'contact_rfq', source_page: pathname });
            }
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn ? submitBtn.innerHTML : 'Submit Inquiry';
            const statusMsg = form.querySelector('.form-status-msg');

            // Client-side trim & email check
            const nameInput = form.querySelector('input[name="name"]');
            const emailInput = form.querySelector('input[name="email"]');
            const msgInput = form.querySelector('textarea[name="message"]');
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (nameInput && !nameInput.value.trim()) {
                if (statusMsg) {
                    statusMsg.className = 'form-status-msg error';
                    statusMsg.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please enter your full name before submitting.';
                }
                nameInput.focus();
                return;
            }
            if (emailInput && !emailRegex.test(emailInput.value.trim())) {
                if (statusMsg) {
                    statusMsg.className = 'form-status-msg error';
                    statusMsg.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please enter a valid business or academic email address.';
                }
                emailInput.focus();
                return;
            }
            if (msgInput && msgInput.value.trim().length < 10) {
                if (statusMsg) {
                    statusMsg.className = 'form-status-msg error';
                    statusMsg.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please provide a brief description of your project scope (at least 10 characters).';
                }
                msgInput.focus();
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Transmitting Inquiry...';
            }

            const formData = new FormData(form);

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();

                if (response.ok && result.success) {
                    if (submitBtn) {
                        submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Inquiry Transmitted!';
                        submitBtn.style.background = '#10b981';
                        submitBtn.style.color = '#020813';
                    }
                    if (statusMsg) {
                        statusMsg.className = 'form-status-msg success';
                        statusMsg.innerHTML = '<i class="fa-solid fa-circle-check"></i> <strong>Thank you.</strong> Your geospatial project requirements have been received. Lead GIS Specialist Teshan Ishara will review your scope and follow up via email.';
                    }
                    trackConversion('generate_lead', {
                        service_category: formData.get('service_category') || formData.get('service_type') || 'General Inquiry',
                        source_page: pathname
                    });
                    form.reset();
                } else {
                    throw new Error(result.message || `HTTP ${response.status}`);
                }
            } catch (err) {
                console.warn('Form submission failed:', err);
                if (statusMsg) {
                    statusMsg.className = 'form-status-msg error';
                    statusMsg.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> We could not transmit your request automatically at this moment. Your message has been preserved above—please send it directly to <a href="mailto:contact@geophoenixgis.com" style="text-decoration:underline;color:#ffffff;">contact@geophoenixgis.com</a> or reach us on <a href="https://wa.me/94715298267" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;color:#ffffff;">WhatsApp (+94 71 529 8267)</a>.';
                }
                trackConversion('form_submit_error', { source_page: pathname });
            } finally {
                setTimeout(() => {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalText;
                        submitBtn.style.background = '';
                        submitBtn.style.color = '';
                    }
                }, 4000);
            }
        });
    });

    // 12. Conversion Click Listeners (Zero PII)
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href') || '';

        if (href.includes('wa.me') || href.includes('whatsapp.com')) {
            trackConversion('whatsapp_click', {
                source_page: pathname
            });
        } else if (href.startsWith('mailto:')) {
            trackConversion('contact_click', {
                contact_method: 'email',
                source_page: pathname
            });
        } else if (href.includes('fiverr.com')) {
            trackConversion('fiverr_click', {
                source_page: pathname
            });
        } else if (href.includes('/contact/')) {
            trackConversion('cta_quote_click', {
                source_page: pathname
            });
        }
    });

    // 13. Testimonials Carousel (if present)
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.nav-dot');
    let currentSlide = 0;
    let slideInterval;

    if (slides.length > 0) {
        const showSlide = (index) => {
            slides.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            slides[index].classList.add('active');
            if (dots[index]) dots[index].classList.add('active');
            currentSlide = index;
        };

        const nextSlide = () => {
            const next = (currentSlide + 1) % slides.length;
            showSlide(next);
        };

        slideInterval = setInterval(nextSlide, 5000);

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                clearInterval(slideInterval);
                const idx = parseInt(dot.getAttribute('data-slide'), 10);
                if (!Number.isNaN(idx) && slides[idx]) {
                    showSlide(idx);
                }
                slideInterval = setInterval(nextSlide, 5000);
            });
        });
    }

    // 14. Amazon Books Slider Horizontal Arrow Navigation (if present)
    const booksGrid = document.querySelector('.books-grid');
    const btnPrevBooks = document.getElementById('btn-prev-books');
    const btnNextBooks = document.getElementById('btn-next-books');

    if (booksGrid && btnPrevBooks && btnNextBooks) {
        const scrollAmount = 240;
        btnPrevBooks.addEventListener('click', () => booksGrid.scrollBy({ left: -scrollAmount, behavior: 'smooth' }));
        btnNextBooks.addEventListener('click', () => booksGrid.scrollBy({ left: scrollAmount, behavior: 'smooth' }));
    }
});
