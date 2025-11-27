gsap.registerPlugin(ScrollTrigger);

// --- Smooth Scrolling (Lenis) ---
try {
    const lenis = new Lenis({
        duration: 1.5, // Slower for smoother feel
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    // Scroll Skew Effect
    let skew = 0;
    lenis.on('scroll', ({ velocity }) => {
        skew = velocity * 0.15; // Adjust sensitivity
        gsap.to('body', {
            skewY: skew,
            duration: 0.2,
            ease: "power2.out",
            overwrite: true
        });
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
} catch (e) {
    console.warn("Lenis not loaded, smooth scrolling disabled.", e);
}
const ring = document.querySelector('.carousel-ring');
if (ring) {
    let rotation = 0;
    const items = document.querySelectorAll('.carousel-item');
    const radius = 400; // Distance from center

    // Position items in a circle
    items.forEach((item, i) => {
        const angle = (i / items.length) * 360;
        item.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
    });

    // Mouse Interaction for Rotation
    let isDown = false;
    let startX;
    let scrollLeft;

    const container = document.querySelector('.carousel-container');

    container.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - container.offsetLeft;
        scrollLeft = rotation;
        container.style.cursor = 'grabbing';
    });

    container.addEventListener('mouseleave', () => {
        isDown = false;
        container.style.cursor = 'grab';
    });

    container.addEventListener('mouseup', () => {
        isDown = false;
        container.style.cursor = 'grab';
    });

    container.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 0.5; // Rotation speed
        rotation = scrollLeft - walk;
        gsap.to(ring, {
            rotationY: rotation,
            duration: 0.5,
            ease: "power2.out"
        });
    });

    // Auto-rotate slowly
    gsap.to(ring, {
        rotationY: "-=360",
        duration: 50,
        repeat: -1,
        ease: "none"
    });
}

// --- Lightbox ---
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const triggers = document.querySelectorAll('.lightbox-trigger');
const closeBtn = document.getElementById('lightbox-close');

if (lightbox) {
    // Track drag state to prevent opening lightbox when dragging
    let isDragging = false;
    const carouselContainer = document.querySelector('.carousel-container');

    if (carouselContainer) {
        carouselContainer.addEventListener('mousedown', () => isDragging = false);
        carouselContainer.addEventListener('mousemove', () => isDragging = true);
    }

    triggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            if (isDragging) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            e.stopPropagation();
            lightboxImg.src = trigger.src;

            // Force display flex first
            lightbox.classList.remove('hidden');
            lightbox.style.display = 'flex';

            // Small delay for transition
            requestAnimationFrame(() => {
                lightbox.classList.add('lightbox-open');
            });
        });
    });

    const closeLightbox = () => {
        lightbox.classList.remove('lightbox-open');
        setTimeout(() => {
            lightbox.classList.add('hidden');
            lightbox.style.display = ''; // Reset inline style
        }, 300);
    };

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) {
            closeLightbox();
        }
    });
}

// --- Magnetic Buttons ---
const magneticBtns = document.querySelectorAll('.magnetic-btn, #summon-btn');
magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        gsap.to(btn, {
            x: x * 0.3, // Magnetic strength
            y: y * 0.3,
            duration: 0.3,
            ease: "power2.out"
        });
    });

    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: "elastic.out(1, 0.3)"
        });
    });
});

// --- Gallery Animations ---
gsap.utils.toArray(".gallery-item").forEach(item => {
    gsap.from(item, {
        scrollTrigger: {
            trigger: item,
            start: "top 85%",
        },
        y: 100,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out"
    });
});

// --- Particle Background ---
const canvas = document.getElementById('particle-canvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 2;
            this.alpha = Math.random() * 0.5;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
            if (this.y < 0) this.y = height;
            if (this.y > height) this.y = 0;
        }

        draw() {
            ctx.fillStyle = `rgba(58, 176, 158, ${this.alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < 100; i++) {
        particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }

    animateParticles();
}

// --- Navbar Scroll Effect ---
window.addEventListener("scroll", () => {
    const nav = document.getElementById("navbar");
    if (nav) {
        if (window.scrollY > 50) {
            nav.classList.add("bg-dragon-dark/90", "backdrop-blur-md", "shadow-lg");
        } else {
            nav.classList.remove("bg-dragon-dark/90", "backdrop-blur-md", "shadow-lg");
        }
    }
});

// --- GSAP Animations ---

// Hero Section
const tl = gsap.timeline();

// Animate FROM invisible state (so if JS fails, they might be visible if we remove opacity-0 in HTML, 
// but here we ensure they animate in)
tl.from(".hero-bg-text", {
    opacity: 0,
    scale: 0.8,
    duration: 2,
    ease: "power4.out"
})
    .from(".hero-image-container", {
        opacity: 0,
        scale: 0.9,
        y: 50,
        duration: 1.5,
        ease: "power2.out"
    }, "-=1.5")
    .from(".hero-content", {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out"
    }, "-=1");

// Parallax Effect for Hero
document.addEventListener("mousemove", (e) => {
    const mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    const mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

    // Background text moves slowly (depth)
    gsap.to(".hero-bg-text", {
        x: mouseX * 20,
        y: mouseY * 10,
        duration: 1.5,
        ease: "power1.out"
    });

    // Dragon moves slightly more
    gsap.to(".dragon-float", {
        x: mouseX * -30, // Inverse movement for parallax
        y: mouseY * -30,
        duration: 1,
        ease: "power1.out"
    });
});

// Dragon Click Shake Effect
const dragonImg = document.getElementById('dragon-img');
if (dragonImg) {
    dragonImg.addEventListener('click', () => {
        gsap.to(dragonImg, {
            x: "+=10",
            yoyo: true,
            repeat: 5,
            duration: 0.05,
            onComplete: () => {
                gsap.set(dragonImg, { x: 0 });
            }
        });
    });
}

// Section Animations (Lore, Abilities, Habitat)
gsap.utils.toArray("section").forEach(section => {
    gsap.from(section.querySelectorAll("h2, p, .ability-card, .stat-item"), {
        scrollTrigger: {
            trigger: section,
            start: "top 80%",
        },
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out"
    });
});

// Stats Bar Animation
gsap.utils.toArray(".stat-bar").forEach(bar => {
    gsap.to(bar, {
        scrollTrigger: {
            trigger: bar,
            start: "top 90%",
        },
        width: bar.getAttribute("data-width"),
        duration: 1.5,
        ease: "power2.out"
    });
});

// --- 3D Tilt Effect ---
const tiltElements = document.querySelectorAll('.tilt-card, .hero-image-container');

tiltElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -10; // Max rotation deg
        const rotateY = ((x - centerX) / centerX) * 10;

        gsap.to(el, {
            rotationX: rotateX,
            rotationY: rotateY,
            duration: 0.5,
            ease: "power1.out",
            transformPerspective: 1000
        });
    });

    el.addEventListener('mouseleave', () => {
        gsap.to(el, {
            rotationX: 0,
            rotationY: 0,
            duration: 0.5,
            ease: "power1.out"
        });
    });
});

// --- Summon Modal ---
const summonBtn = document.getElementById('summon-btn');
const modal = document.getElementById('summon-modal');
const closeModal = document.getElementById('close-modal');
const modalContent = document.getElementById('modal-content');

if (summonBtn && modal && closeModal && modalContent) {
    summonBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
        gsap.to(modalContent, {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            ease: "back.out(1.7)"
        });
    });

    closeModal.addEventListener('click', () => {
        gsap.to(modalContent, {
            opacity: 0,
            scale: 0.9,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => modal.classList.add('hidden')
        });
    });
}
