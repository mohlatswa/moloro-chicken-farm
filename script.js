/**
 * Moloro Chicken Farm — Main Script (Multi-Page)
 * Security: No eval(), no innerHTML with user data, input sanitization,
 * honeypot bot detection, rate limiting on form submission.
 */
(function () {
    'use strict';

    // ==========================================
    // UTILITY: Input Sanitization
    // ==========================================
    function sanitizeInput(str) {
        if (typeof str !== 'string') return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;')
            .trim();
    }

    function isValidEmail(email) {
        return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(email);
    }

    function isValidPhone(phone) {
        if (!phone) return true;
        return /^[0-9+\-\s()]{7,20}$/.test(phone);
    }

    // ==========================================
    // NAVIGATION
    // ==========================================
    var header = document.querySelector('.site-header');
    var navToggle = document.querySelector('.nav-toggle');
    var navMenu = document.getElementById('nav-menu');
    var navLinks = document.querySelectorAll('.nav-link');

    function handleScroll() {
        if (header && !header.classList.contains('site-header--solid')) {
            if (window.scrollY > 60) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        var backToTop = document.getElementById('back-to-top');
        if (backToTop) {
            if (window.scrollY > 500) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Mobile nav toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
            navToggle.setAttribute('aria-expanded', String(!isOpen));
            navMenu.classList.toggle('open');
            document.body.style.overflow = isOpen ? '' : 'hidden';
        });

        // Close on link click
        navLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                if (navMenu.classList.contains('open')) {
                    navMenu.classList.remove('open');
                    navToggle.setAttribute('aria-expanded', 'false');
                    document.body.style.overflow = '';
                }
            });
        });

        // Close on Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
                navToggle.focus();
            }
        });
    }

    // Back to top
    var backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ==========================================
    // SCROLL REVEAL ANIMATIONS
    // ==========================================
    function setupRevealAnimations() {
        var revealSelectors = [
            '.section-label', '.section-heading', '.section-desc',
            '.about-image-frame', '.about-body', '.about-values', '.about-stats',
            '.product-card', '.gallery-item', '.testimonial-card',
            '.contact-info-col', '.contact-form-col',
            '.value-card', '.why-item', '.service-extra-card',
            '.contact-card', '.home-about-text', '.home-about-image',
            '.contact-quick-info', '.map-placeholder'
        ];

        revealSelectors.forEach(function (selector) {
            var elements = document.querySelectorAll(selector);
            elements.forEach(function (el, index) {
                el.classList.add('reveal');
                if (selector.includes('product-card') || selector.includes('gallery-item') ||
                    selector.includes('testimonial-card') || selector.includes('value-card') ||
                    selector.includes('service-extra-card') || selector.includes('contact-card') ||
                    selector.includes('why-item')) {
                    el.classList.add('reveal-delay-' + Math.min((index % 4) + 1, 4));
                }
            });
        });

        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

            document.querySelectorAll('.reveal').forEach(function (el) {
                observer.observe(el);
            });
        } else {
            document.querySelectorAll('.reveal').forEach(function (el) {
                el.classList.add('visible');
            });
        }
    }

    setupRevealAnimations();

    // ==========================================
    // STAT COUNTER ANIMATION
    // ==========================================
    function animateCounters() {
        var counters = document.querySelectorAll('.stat-number[data-count]');
        if (!counters.length) return;

        if ('IntersectionObserver' in window) {
            var counterObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var el = entry.target;
                        var target = parseInt(el.getAttribute('data-count'), 10);
                        var duration = 1500;
                        var startTime = null;

                        function step(timestamp) {
                            if (!startTime) startTime = timestamp;
                            var progress = Math.min((timestamp - startTime) / duration, 1);
                            var eased = 1 - Math.pow(1 - progress, 3);
                            el.textContent = Math.floor(eased * target);
                            if (progress < 1) {
                                requestAnimationFrame(step);
                            } else {
                                el.textContent = target;
                            }
                        }

                        requestAnimationFrame(step);
                        counterObserver.unobserve(el);
                    }
                });
            }, { threshold: 0.5 });

            counters.forEach(function (counter) {
                counterObserver.observe(counter);
            });
        } else {
            counters.forEach(function (counter) {
                counter.textContent = counter.getAttribute('data-count');
            });
        }
    }

    animateCounters();

    // ==========================================
    // GALLERY FILTERS
    // ==========================================
    var filterButtons = document.querySelectorAll('.gallery-filter');
    var galleryItems = document.querySelectorAll('.gallery-item[data-category]');

    if (filterButtons.length && galleryItems.length) {
        filterButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var filter = btn.getAttribute('data-filter');

                // Update active state
                filterButtons.forEach(function (b) {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');

                // Filter items
                galleryItems.forEach(function (item) {
                    if (filter === 'all' || item.getAttribute('data-category') === filter) {
                        item.classList.remove('hidden');
                    } else {
                        item.classList.add('hidden');
                    }
                });
            });
        });
    }

    // ==========================================
    // CONTACT FORM — Validation & Security
    // ==========================================
    var contactForm = document.getElementById('contact-form');
    var submitBtn = document.getElementById('submit-btn');
    var formStatus = document.getElementById('form-status');
    var lastSubmitTime = 0;
    var RATE_LIMIT_MS = 10000;

    if (contactForm) {
        var messageField = document.getElementById('message');
        var charCount = document.getElementById('message-count');

        if (messageField && charCount) {
            messageField.addEventListener('input', function () {
                charCount.textContent = messageField.value.length + ' / 2000';
            });
        }

        var fieldsToValidate = ['name', 'email', 'phone', 'subject', 'message'];
        fieldsToValidate.forEach(function (fieldName) {
            var field = document.getElementById(fieldName);
            if (field) {
                field.addEventListener('blur', function () { validateField(fieldName); });
                field.addEventListener('input', function () {
                    var errorEl = document.getElementById(fieldName + '-error');
                    if (errorEl && errorEl.textContent) {
                        errorEl.textContent = '';
                        field.classList.remove('error');
                    }
                });
            }
        });

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var now = Date.now();
            if (now - lastSubmitTime < RATE_LIMIT_MS) {
                showFormStatus('Please wait a moment before submitting again.', 'error');
                return;
            }

            var honeypot = document.getElementById('website');
            if (honeypot && honeypot.value) {
                showFormStatus('Thank you! Your message has been sent.', 'success');
                return;
            }

            var isValid = true;
            fieldsToValidate.forEach(function (fieldName) {
                if (!validateField(fieldName)) isValid = false;
            });

            if (!isValid) {
                var firstError = contactForm.querySelector('.form-input.error');
                if (firstError) firstError.focus();
                return;
            }

            var formData = {
                name: sanitizeInput(document.getElementById('name').value),
                email: sanitizeInput(document.getElementById('email').value),
                phone: sanitizeInput(document.getElementById('phone').value),
                subject: sanitizeInput(document.getElementById('subject').value),
                message: sanitizeInput(document.getElementById('message').value)
            };

            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
            lastSubmitTime = now;

            setTimeout(function () {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                showFormStatus(
                    'Thank you, ' + formData.name + '! Your message has been received. Elvis will get back to you soon.',
                    'success'
                );
                contactForm.reset();
                if (charCount) charCount.textContent = '0 / 2000';
                contactForm.querySelectorAll('.form-input').forEach(function (input) {
                    input.classList.remove('valid', 'error');
                });
                console.log('Form submitted:', formData);
            }, 1500);
        });
    }

    function validateField(fieldName) {
        var field = document.getElementById(fieldName);
        var errorEl = document.getElementById(fieldName + '-error');
        if (!field || !errorEl) return true;

        var value = field.value.trim();
        var error = '';

        switch (fieldName) {
            case 'name':
                if (!value) error = 'Please enter your name.';
                else if (value.length < 2) error = 'Name must be at least 2 characters.';
                else if (value.length > 100) error = 'Name is too long.';
                else if (!/^[a-zA-Z\s\-'.]+$/.test(value)) error = 'Name contains invalid characters.';
                break;
            case 'email':
                if (!value) error = 'Please enter your email address.';
                else if (!isValidEmail(value)) error = 'Please enter a valid email address.';
                break;
            case 'phone':
                if (value && !isValidPhone(value)) error = 'Please enter a valid phone number.';
                break;
            case 'subject':
                if (!value) error = 'Please select a subject.';
                break;
            case 'message':
                if (!value) error = 'Please enter your message.';
                else if (value.length < 10) error = 'Message must be at least 10 characters.';
                else if (value.length > 2000) error = 'Message is too long (max 2000 characters).';
                break;
        }

        errorEl.textContent = error;
        if (error) {
            field.classList.add('error');
            field.classList.remove('valid');
            return false;
        } else {
            field.classList.remove('error');
            if (value) field.classList.add('valid');
            return true;
        }
    }

    function showFormStatus(message, type) {
        if (!formStatus) return;
        formStatus.textContent = message;
        formStatus.className = 'form-status ' + type;
        if (type === 'success') {
            setTimeout(function () {
                formStatus.textContent = '';
                formStatus.className = 'form-status';
            }, 8000);
        }
    }

    // ==========================================
    // FOOTER — Current Year
    // ==========================================
    var yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // ==========================================
    // SMOOTH SCROLL for anchor links
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

})();
