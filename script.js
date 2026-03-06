/* ========================================
   CHAKMAR LUXE — Landing Page Dépôt-Vente
   JavaScript — Formulaire Multi-étapes & Interactions
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- Smooth Scroll pour les ancres ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // --- Header scroll effect ---
    const header = document.getElementById('header');
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (scrollY > 60) {
            header.style.boxShadow = '0 2px 20px rgba(26, 20, 18, 0.08)';
        } else {
            header.style.boxShadow = 'none';
        }
        lastScroll = scrollY;
    }, { passive: true });

    // --- Formulaire Multi-étapes ---
    const wizard = document.getElementById('formWizard');
    const form = document.getElementById('depotForm');
    const panels = wizard.querySelectorAll('.form-wizard__panel');
    const progressBar = document.getElementById('progressBar');
    const dots = wizard.querySelectorAll('.form-wizard__step-dot');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    const formSuccess = document.getElementById('formSuccess');
    const brandOtherField = document.getElementById('brandOtherField');

    let currentStep = 1;
    const totalSteps = panels.length;

    function updateWizard() {
        // Panels
        panels.forEach(panel => {
            panel.classList.remove('active');
            if (parseInt(panel.dataset.panel) === currentStep) {
                panel.classList.add('active');
            }
        });

        // Progress bar
        const progress = (currentStep / totalSteps) * 100;
        progressBar.style.setProperty('--progress', `${progress}%`);
        progressBar.querySelector('::after') // fallback below
        progressBar.setAttribute('style', '');
        // We'll use a direct child element approach
        updateProgressBarWidth(progress);

        // Dots
        dots.forEach(dot => {
            const step = parseInt(dot.dataset.step);
            dot.classList.remove('active', 'completed');
            if (step === currentStep) dot.classList.add('active');
            if (step < currentStep) dot.classList.add('completed');
        });

        // Navigation buttons
        prevBtn.style.visibility = currentStep === 1 ? 'hidden' : 'visible';

        if (currentStep === totalSteps) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'inline-flex';
        } else {
            nextBtn.style.display = 'inline-flex';
            submitBtn.style.display = 'none';
        }
    }

    function updateProgressBarWidth(percent) {
        // Dynamically update the pseudo-element width via CSS variable
        progressBar.style.cssText = `--progress-width: ${percent}%`;
        // Since we can't directly style ::after, we inject a style
        let styleEl = document.getElementById('progressStyle');
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = 'progressStyle';
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = `
            .form-wizard__progress-bar::after {
                width: ${percent}% !important;
            }
        `;
    }

    function validateStep(step) {
        switch (step) {
            case 1: {
                const brand = form.querySelector('input[name="brand"]:checked');
                if (!brand) {
                    shakeElement(wizard.querySelector('.form-wizard__brands'));
                    return false;
                }
                if (brand.value === 'Autre') {
                    const otherInput = form.querySelector('input[name="brand_other"]');
                    if (!otherInput.value.trim()) {
                        otherInput.classList.add('error');
                        otherInput.focus();
                        return false;
                    }
                    otherInput.classList.remove('error');
                }
                return true;
            }
            case 2: {
                const condition = form.querySelector('input[name="condition"]:checked');
                if (!condition) {
                    shakeElement(wizard.querySelector('.form-wizard__conditions'));
                    return false;
                }
                return true;
            }
            case 3: {
                // Photos are optional for estimation
                return true;
            }
            case 4: {
                const firstName = form.querySelector('#firstName');
                const email = form.querySelector('#email');
                const consent = form.querySelector('input[name="consent"]');
                let valid = true;

                if (!firstName.value.trim()) {
                    firstName.classList.add('error');
                    valid = false;
                } else {
                    firstName.classList.remove('error');
                }

                if (!email.value.trim() || !isValidEmail(email.value)) {
                    email.classList.add('error');
                    valid = false;
                } else {
                    email.classList.remove('error');
                }

                if (!consent.checked) {
                    consent.closest('.form-checkbox').querySelector('.form-checkbox__mark').style.borderColor = '#c0392b';
                    valid = false;
                } else {
                    consent.closest('.form-checkbox').querySelector('.form-checkbox__mark').style.borderColor = '';
                }

                if (!valid) {
                    const firstError = form.querySelector('.error');
                    if (firstError) firstError.focus();
                }

                return valid;
            }
        }
        return true;
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function shakeElement(el) {
        el.style.animation = 'none';
        el.offsetHeight; // reflow
        el.style.animation = 'shake 0.4s ease';
        setTimeout(() => { el.style.animation = ''; }, 400);
    }

    // Add shake keyframes
    const shakeStyle = document.createElement('style');
    shakeStyle.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-8px); }
            40% { transform: translateX(8px); }
            60% { transform: translateX(-4px); }
            80% { transform: translateX(4px); }
        }
    `;
    document.head.appendChild(shakeStyle);

    // Next button
    nextBtn.addEventListener('click', () => {
        if (validateStep(currentStep)) {
            currentStep++;
            updateWizard();
            wizard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });

    // Previous button
    prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            updateWizard();
        }
    });

    // Auto-advance on brand selection
    form.querySelectorAll('input[name="brand"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'Autre') {
                brandOtherField.style.display = 'block';
                setTimeout(() => {
                    form.querySelector('input[name="brand_other"]').focus();
                }, 100);
            } else {
                brandOtherField.style.display = 'none';
                // Auto-advance after short delay
                setTimeout(() => {
                    currentStep++;
                    updateWizard();
                }, 400);
            }
        });
    });

    // Auto-advance on condition selection
    form.querySelectorAll('input[name="condition"]').forEach(radio => {
        radio.addEventListener('change', () => {
            setTimeout(() => {
                currentStep++;
                updateWizard();
            }, 400);
        });
    });

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateStep(currentStep)) return;

        // Collect form data
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
            if (key !== 'photos') {
                data[key] = value;
            }
        });

        // Log for demo (replace with actual API call)
        console.log('Form submitted:', data);

        // Show success
        const successName = document.getElementById('successName');
        successName.textContent = data.firstName || '';

        form.style.display = 'none';
        wizard.querySelector('.form-wizard__progress').style.display = 'none';
        wizard.querySelector('.form-wizard__nav').style.display = 'none';
        formSuccess.style.display = 'block';

        // Scroll to success message
        wizard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Initialize
    updateWizard();

    // --- Photo Upload ---
    const dropZone = document.getElementById('dropZone');
    const photoInput = document.getElementById('photoInput');
    const photoPreview = document.getElementById('photoPreview');

    if (dropZone) {
        ['dragenter', 'dragover'].forEach(event => {
            dropZone.addEventListener(event, (e) => {
                e.preventDefault();
                dropZone.classList.add('dragover');
            });
        });

        ['dragleave', 'drop'].forEach(event => {
            dropZone.addEventListener(event, (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
            });
        });

        dropZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            handleFiles(files);
        });

        photoInput.addEventListener('change', (e) => {
            handleFiles(e.target.files);
        });
    }

    function handleFiles(files) {
        photoPreview.innerHTML = '';
        const maxFiles = 4;
        const fileList = Array.from(files).slice(0, maxFiles);

        fileList.forEach(file => {
            if (!file.type.startsWith('image/')) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.classList.add('photo-upload__thumb');
                img.alt = 'Photo de votre pièce';
                photoPreview.appendChild(img);
            };
            reader.readAsDataURL(file);
        });
    }

    // --- Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.steps__card, .trust__item, .testimonial, .showcase__card');
    revealElements.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- Stagger animation for grid items ---
    const staggerSections = [
        { selector: '.steps__card', parent: '.steps__grid' },
        { selector: '.trust__item', parent: '.trust__grid' },
        { selector: '.testimonial', parent: '.testimonials' },
        { selector: '.showcase__card', parent: '.showcase__carousel' }
    ];

    staggerSections.forEach(({ selector, parent }) => {
        const parentEl = document.querySelector(parent);
        if (!parentEl) return;

        const items = parentEl.querySelectorAll(selector);
        items.forEach((item, index) => {
            item.style.transitionDelay = `${index * 0.1}s`;
        });
    });

});
