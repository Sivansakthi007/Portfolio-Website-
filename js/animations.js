/* ==========================================================================
   GSAP, AOS, Typed.js, Swiper & Particles Controller - js/animations.js
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Particles.js background immediately
    initParticles();
    
    // 2. Initialize Splash Screen Animation (Exactly 3.0s total duration)
    runSplashScreen();
});

/* --------------------------------------------------------------------------
   1. Splash Screen Animation Timeline (GSAP)
   -------------------------------------------------------------------------- */
function runSplashScreen() {
    const splash = document.getElementById('splash-screen');
    const letters = document.querySelectorAll('.splash-letter');
    
    if (!splash) return;

    // Prevent scrolling during splash
    document.body.style.overflow = 'hidden';

    // GSAP Timeline setup
    const tl = gsap.timeline();

    // Step A: Letter-by-letter reveal (Fade in, scale down, decrease blur)
    tl.to(letters, {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out'
    });

    // Step B: Sweep linear shine gradient (Gradient sweep effect)
    tl.to(letters, {
        backgroundPosition: '-200% center',
        duration: 1.2,
        ease: 'power1.inOut'
    }, "-=0.4");

    // Step C: Soft white glow transition
    tl.to('.splash-text', {
        textShadow: '0 0 25px rgba(255, 255, 255, 0.45), 0 0 50px rgba(255, 255, 255, 0.2)',
        filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.35))',
        duration: 0.8,
        ease: 'power2.out'
    }, "-=1.0");

    // Step D: Smooth zoom-out and fade transition to Home at 2.5s (completes by 3.0s)
    tl.to(splash, {
        opacity: 0,
        scale: 1.03,
        duration: 0.5,
        ease: 'power3.inOut'
    }, 2.5); // Starts exactly at 2.5s, ends at 3.0s

    // Step E: Hide splash element completely and kick off main page animations
    tl.call(() => {
        splash.style.display = 'none';
        document.body.style.overflow = ''; // Restore scroll
        
        // Trigger all standard site animations after splash screen exits
        initSiteAnimations();
    });
}

/* --------------------------------------------------------------------------
   2. Site-wide Animations Initializations (Post Splash Screen)
   -------------------------------------------------------------------------- */
function initSiteAnimations() {
    // A. Initialize AOS scroll reveal
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 850,
            easing: 'ease-out-cubic',
            once: true,
            offset: 80
        });
    }

    // B. Initialize Typing effect (Typed.js)
    if (typeof Typed !== 'undefined' && document.querySelector('.typed-text')) {
        new Typed('.typed-text', {
            strings: [
                'Software Engineer',
                'Full Stack Developer',
                'Java Developer',
                'AI Enthusiast'
            ],
            typeSpeed: 60,
            backSpeed: 35,
            backDelay: 2000,
            loop: true,
            showCursor: false // Custom blinking border is used in CSS
        });
    }

    // C. Initialize Swiper Slider (Certificates)
    if (typeof Swiper !== 'undefined' && document.querySelector('.cert-swiper')) {
        new Swiper('.cert-swiper', {
            slidesPerView: 1,
            spaceBetween: 20,
            loop: false,
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
                dynamicBullets: true
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev'
            },
            breakpoints: {
                480: {
                    slidesPerView: 1.5,
                    spaceBetween: 20
                },
                768: {
                    slidesPerView: 2.2,
                    spaceBetween: 24
                },
                1024: {
                    slidesPerView: 3,
                    spaceBetween: 30
                }
            }
        });
    }

    // D. Initialize GSAP ScrollTrigger for Skills Progress Bars
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        const skillProgressBars = document.querySelectorAll('.skill-progress');
        skillProgressBars.forEach(bar => {
            const targetWidth = bar.getAttribute('data-progress');
            gsap.to(bar, {
                width: targetWidth,
                duration: 1.5,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: bar.closest('.skills-card'),
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            });
        });

        // E. Initialize GSAP ScrollTrigger Achievement Counters
        const counters = document.querySelectorAll('.counter');
        counters.forEach(counter => {
            const targetVal = parseFloat(counter.getAttribute('data-target'));
            const isDecimal = counter.hasAttribute('data-decimal');
            
            gsap.to(counter, {
                innerText: targetVal,
                duration: 2.0,
                snap: { innerText: 1 },
                scrollTrigger: {
                    trigger: counter.closest('.achievement-card'),
                    start: 'top 90%',
                    toggleActions: 'play none none none'
                },
                onUpdate: function() {
                    // Force display to look like an integer during count up
                    counter.innerText = Math.floor(counter.innerText);
                },
                onComplete: function() {
                    counter.innerText = targetVal; // Set final correct value
                }
            });
        });
    }
}

/* --------------------------------------------------------------------------
   3. Starry Background Particles.js Config
   -------------------------------------------------------------------------- */
function initParticles() {
    if (typeof particlesJS === 'undefined') return;

    particlesJS('particles-js', {
        "particles": {
            "number": {
                "value": 45, // Elegant, low particle density
                "density": {
                    "enable": true,
                    "value_area": 800
                }
            },
            "color": {
                "value": "#ffffff"
            },
            "shape": {
                "type": "circle"
            },
            "opacity": {
                "value": 0.15, // Soft, subtle stars
                "random": true,
                "anim": {
                    "enable": true,
                    "speed": 0.5,
                    "opacity_min": 0.05,
                    "sync": false
                }
            },
            "size": {
                "value": 1.5,
                "random": true,
                "anim": {
                    "enable": false
                }
            },
            "line_linked": {
                "enable": false // No networking lines to ensure cleanliness
            },
            "move": {
                "enable": true,
                "speed": 0.4, // Extremely slow drifting
                "direction": "none",
                "random": true,
                "straight": false,
                "out_mode": "out",
                "bounce": false
            }
        },
        "interactivity": {
            "detect_on": "canvas",
            "events": {
                "onhover": {
                    "enable": false
                },
                "onclick": {
                    "enable": false
                },
                "resize": true
            }
        },
        "retina_detect": true
    });
}
