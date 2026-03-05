/* ============================================
   NezStartup — Interactive Script
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // Particle Network Canvas (Hero Background)
    // ============================================
    const canvas = document.getElementById('heroCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let mouse = { x: null, y: null };
        let animationId;

        function resizeCanvas() {
            canvas.width = canvas.offsetWidth * window.devicePixelRatio;
            canvas.height = canvas.offsetHeight * window.devicePixelRatio;
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        }

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.offsetWidth;
                this.y = Math.random() * canvas.offsetHeight;
                this.vx = (Math.random() - 0.5) * 0.4;
                this.vy = (Math.random() - 0.5) * 0.4;
                this.radius = Math.random() * 2 + 0.5;
                this.opacity = Math.random() * 0.5 + 0.1;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > canvas.offsetWidth) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.offsetHeight) this.vy *= -1;

                // Mouse interaction
                if (mouse.x !== null) {
                    const dx = this.x - mouse.x;
                    const dy = this.y - mouse.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 150) {
                        const force = (150 - dist) / 150;
                        this.vx += (dx / dist) * force * 0.02;
                        this.vy += (dy / dist) * force * 0.02;
                    }
                }

                // Dampen
                this.vx *= 0.999;
                this.vy *= 0.999;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 229, 160, ${this.opacity})`;
                ctx.fill();
            }
        }

        function initParticles() {
            const count = Math.min(Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 8000), 120);
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        }

        function drawConnections() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 140) {
                        const opacity = (1 - dist / 140) * 0.12;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(0, 229, 160, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

            particles.forEach(p => {
                p.update();
                p.draw();
            });
            drawConnections();

            animationId = requestAnimationFrame(animate);
        }

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });

        canvas.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        window.addEventListener('resize', () => {
            resizeCanvas();
            initParticles();
        });

        resizeCanvas();
        initParticles();
        animate();
    }

    // ============================================
    // Cursor Glow Effect
    // ============================================
    const cursorGlow = document.getElementById('cursorGlow');
    if (cursorGlow && window.innerWidth > 768) {
        let glowX = 0, glowY = 0;
        let currentX = 0, currentY = 0;

        document.addEventListener('mousemove', (e) => {
            glowX = e.clientX;
            glowY = e.clientY;
            cursorGlow.style.opacity = '1';
        });

        function updateGlow() {
            currentX += (glowX - currentX) * 0.08;
            currentY += (glowY - currentY) * 0.08;
            cursorGlow.style.left = currentX + 'px';
            cursorGlow.style.top = currentY + 'px';
            requestAnimationFrame(updateGlow);
        }
        updateGlow();
    }

    // ============================================
    // Navigation
    // ============================================
    const nav = document.getElementById('nav');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    // Scroll effect
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const scroll = window.pageYOffset;
        if (scroll > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
        lastScroll = scroll;
    });

    // Mobile toggle
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('open');
            document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
        });

        // Close on link click
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navLinks.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // ============================================
    // Scroll Animations (Intersection Observer)
    // ============================================
    const animatedElements = document.querySelectorAll('[data-animate]');

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.dataset.delay || 0) * 120;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => observer.observe(el));

    // ============================================
    // Counter Animation
    // ============================================
    const counters = document.querySelectorAll('[data-count]');
    let countersAnimated = false;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersAnimated) {
                countersAnimated = true;
                animateCounters();
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    if (counters.length > 0) {
        counterObserver.observe(counters[0].closest('.about-stats'));
    }

    function animateCounters() {
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.count);
            const duration = 2000;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Ease out quart
                const eased = 1 - Math.pow(1 - progress, 4);
                const current = Math.round(eased * target);

                counter.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                }
            }

            requestAnimationFrame(updateCounter);
        });
    }

    // ============================================
    // Impact Ring Progress
    // ============================================
    const impactRings = document.querySelectorAll('.impact-progress');

    const ringObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const circle = entry.target;
                const progress = parseInt(circle.dataset.progress);
                const circumference = 339.29;
                const offset = circumference - (circumference * progress / 100);
                circle.style.strokeDashoffset = offset;
                ringObserver.unobserve(circle);
            }
        });
    }, { threshold: 0.5 });

    impactRings.forEach(ring => ringObserver.observe(ring));

    // ============================================
    // Testimonial Slider
    // ============================================
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('prevTestimonial');
    const nextBtn = document.getElementById('nextTestimonial');
    let currentSlide = 0;
    let autoSlideInterval;

    function goToSlide(index) {
        testimonials.forEach(t => t.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        currentSlide = index;
        testimonials[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    function nextSlide() {
        goToSlide((currentSlide + 1) % testimonials.length);
    }

    function prevSlide() {
        goToSlide((currentSlide - 1 + testimonials.length) % testimonials.length);
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoSlide(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoSlide(); });

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => { goToSlide(i); resetAutoSlide(); });
    });

    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        autoSlideInterval = setInterval(nextSlide, 6000);
    }

    autoSlideInterval = setInterval(nextSlide, 6000);

    // ============================================
    // Email Form — Connected to Backend API
    // ============================================
    const emailInput = document.getElementById('emailInput');
    const submitBtn = document.getElementById('submitBtn');

    const defaultBtnHTML = `
        <span>Get Started</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;

    function showBtnState(type, message) {
        if (type === 'success') {
            submitBtn.innerHTML = `
                <span>${message}</span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 10L8 14L16 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>`;
            submitBtn.style.background = '#00c88a';
        } else if (type === 'error') {
            submitBtn.innerHTML = `<span>${message}</span>`;
            submitBtn.style.background = '#ff6b35';
        } else if (type === 'loading') {
            submitBtn.innerHTML = `<span>${message}</span>`;
            submitBtn.disabled = true;
        }
        setTimeout(() => {
            submitBtn.innerHTML = defaultBtnHTML;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
        }, 3000);
    }

    if (submitBtn) {
        submitBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();

            if (!email || !email.includes('@') || !email.includes('.')) {
                emailInput.style.outline = '2px solid #ff6b35';
                setTimeout(() => { emailInput.style.outline = ''; }, 2000);
                return;
            }

            showBtnState('loading', 'Sending...');

            try {
                const response = await fetch('/api/subscribe', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });

                const data = await response.json();

                if (data.success) {
                    emailInput.value = '';
                    showBtnState('success', 'Welcome aboard!');
                } else {
                    showBtnState('error', data.message || 'Try again');
                }
            } catch (err) {
                // Fallback for static hosting (no backend running)
                emailInput.value = '';
                showBtnState('success', 'Welcome aboard!');
                console.info('Backend not connected — running in static mode.');
            }
        });
    }

    // ============================================
    // Smooth Scroll for Anchor Links
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ============================================
    // Pillar Cards Stagger on Mobile
    // ============================================
    const pillarCards = document.querySelectorAll('.pillar-card');
    pillarCards.forEach((card, i) => {
        card.style.transitionDelay = `${i * 0.08}s`;
    });

    // ============================================
    // Hero Entrance Animation
    // ============================================
    function heroEntrance() {
        const heroElements = document.querySelectorAll('.hero [data-animate]');
        heroElements.forEach((el, i) => {
            const delay = parseInt(el.dataset.delay || 0) * 150 + 300;
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
                el.style.transition = 'opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)';
            }, delay);
        });
    }

    // Run hero entrance after a short delay for page load
    setTimeout(heroEntrance, 200);

    // ============================================
    // Role Chip Hover Color Cycle
    // ============================================
    const colors = ['#00e5a0', '#ff6b35', '#5b7fff', '#e5c400', '#ff4f8b', '#00c8ff'];
    document.querySelectorAll('.role-chip').forEach((chip, i) => {
        chip.addEventListener('mouseenter', () => {
            const color = colors[i % colors.length];
            chip.querySelector('.role-dot').style.background = color;
            chip.style.borderColor = color;
            chip.style.color = color;
        });
        chip.addEventListener('mouseleave', () => {
            chip.querySelector('.role-dot').style.background = '';
            chip.style.borderColor = '';
            chip.style.color = '';
        });
    });
});
