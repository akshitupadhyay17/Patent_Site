/* ============================================
   PatentEdge — Interactions & Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ---------- HERO PARTICLE CANVAS ----------
    const canvas = document.getElementById('hero-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;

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
            this.size = Math.random() * 1.8 + 0.4;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.opacity = Math.random() * 0.4 + 0.1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.offsetWidth) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.offsetHeight) this.speedY *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(59, 130, 246, ${this.opacity})`;
            ctx.fill();
        }
    }

    function initParticles() {
        const count = Math.min(100, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 12000));
        particles = Array.from({ length: count }, () => new Particle());
    }

    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 140) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(59, 130, 246, ${0.06 * (1 - dist / 140)})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
        particles.forEach(p => { p.update(); p.draw(); });
        connectParticles();
        animId = requestAnimationFrame(animateParticles);
    }

    resizeCanvas();
    initParticles();
    animateParticles();

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            cancelAnimationFrame(animId);
            resizeCanvas();
            initParticles();
            animateParticles();
        }, 200);
    });


    // ---------- STICKY HEADER ----------
    const header = document.getElementById('header');
    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();


    // ---------- SCROLL REVEAL ----------
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


    // ---------- STATS COUNTER ----------
    let statsCounted = false;
    const statsSection = document.querySelector('.stats');
    if (statsSection) {
        const statsObserver = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !statsCounted) {
                    statsCounted = true;
                    document.querySelectorAll('.stat__number').forEach(num => {
                        const target = parseInt(num.dataset.target, 10);
                        const duration = 2000;
                        const start = performance.now();
                        const step = (now) => {
                            const progress = Math.min((now - start) / duration, 1);
                            const eased = 1 - Math.pow(1 - progress, 3);
                            num.textContent = Math.floor(eased * target);
                            if (progress < 1) requestAnimationFrame(step);
                            else num.textContent = target;
                        };
                        requestAnimationFrame(step);
                    });
                }
            },
            { threshold: 0.3 }
        );
        statsObserver.observe(statsSection);
    }


    // ---------- MOBILE MENU ----------
    const menuToggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('nav');
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('open');
        nav.classList.toggle('open');
        document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });
    // Close on nav link click
    nav.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('open');
            nav.classList.remove('open');
            document.body.style.overflow = '';
        });
    });


    // ---------- ACTIVE NAV LINK ----------
    const sections = document.querySelectorAll('.section[id]');
    const navLinks = document.querySelectorAll('.nav__link:not(.nav__link--cta)');
    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navLinks.forEach(link => {
                        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
                    });
                }
            });
        },
        { rootMargin: '-30% 0px -70% 0px' }
    );
    sections.forEach(sec => navObserver.observe(sec));


    // ---------- FLOATING CTA ----------
    const floatingCta = document.getElementById('floating-cta');
    const floatingObserver = new IntersectionObserver(
        ([entry]) => {
            floatingCta.classList.toggle('visible', !entry.isIntersecting);
        },
        { threshold: 0.1 }
    );
    floatingObserver.observe(document.getElementById('hero'));


    // ---------- SMOOTH SCROLL (fallback) ----------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });


    // ---------- CONTACT FORM VALIDATION ----------
    const form = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // Reset errors
            form.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));
            formStatus.textContent = '';
            formStatus.className = 'form-status';

            let valid = true;
            const name = form.querySelector('#name');
            const email = form.querySelector('#email');
            const message = form.querySelector('#message');

            if (!name.value.trim()) { name.closest('.form-group').classList.add('error'); valid = false; }
            if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
                email.closest('.form-group').classList.add('error'); valid = false;
            }
            if (!message.value.trim()) { message.closest('.form-group').classList.add('error'); valid = false; }

            if (!valid) {
                formStatus.textContent = 'Please fill in all required fields correctly.';
                formStatus.classList.add('error-msg');
                return;
            }

            // Simulate submission
            formStatus.textContent = 'Sending…';
            setTimeout(() => {
                formStatus.textContent = 'Thank you! We\'ll get back to you within 24 hours.';
                formStatus.classList.add('success');
                form.reset();
            }, 1200);
        });
    }

});
