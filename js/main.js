/* ==========================================================================
   Core Website Logic & Interactions - js/main.js
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initVideoModal();
    initCertLightbox();
});

/* --------------------------------------------------------------------------
   1. Navigation: Mobile Menu, Scroll Progress, Active Links
   -------------------------------------------------------------------------- */
function initNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const scrollProgressBar = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    // Toggle Mobile menu
    hamburger.addEventListener('click', () => {
        const isActive = hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        if (isActive) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });

    // Close Mobile menu when link clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Close mobile menu and reset scrolling when screen is resized above tablet breakpoint
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // Track scroll events (Progress Bar & Back to Top button)
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        
        // Progress bar width
        if (scrollProgressBar) {
            scrollProgressBar.style.width = scrolled + "%";
        }

        // Back to top button visibility
        if (backToTopBtn) {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('active');
            } else {
                backToTopBtn.classList.remove('active');
            }
        }
    });

    // Intersection Observer for Active menu link highlights
    const sections = document.querySelectorAll('section[id]');
    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Trigger highlights when section occupies the middle view area
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

// Scroll smoothly to top
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

/* --------------------------------------------------------------------------
   2. Custom YouTube-Style Video Player Modal Logic
   -------------------------------------------------------------------------- */
let videoModal, demoVideo, modalVideoTitle;
let playPauseBtn, timeDisplay, volumeBtn, volumeSlider, fullscreenBtn;
let videoProgressContainer, videoProgress;

function initVideoModal() {
    videoModal = document.getElementById('video-modal');
    demoVideo = document.getElementById('demo-video');
    modalVideoTitle = document.getElementById('modal-video-title');
    
    playPauseBtn = document.getElementById('play-pause-btn');
    timeDisplay = document.getElementById('time-display');
    volumeBtn = document.getElementById('volume-btn');
    volumeSlider = document.getElementById('volume-slider');
    fullscreenBtn = document.getElementById('fullscreen-btn');
    videoProgressContainer = document.getElementById('video-progress-container');
    videoProgress = document.getElementById('video-progress');

    if (!videoModal || !demoVideo) return;

    // Toggle Play/Pause on click
    playPauseBtn.addEventListener('click', togglePlay);
    demoVideo.addEventListener('click', togglePlay);

    // Update play/pause icon on actual video state triggers
    demoVideo.addEventListener('play', () => {
        playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    });
    demoVideo.addEventListener('pause', () => {
        playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    });

    // Video progress update (timeline and time digits)
    demoVideo.addEventListener('timeupdate', updateVideoProgress);

    // Seek video position via progress clicks
    videoProgressContainer.addEventListener('click', seekVideo);

    // Volume controllers
    volumeSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        demoVideo.volume = val;
        demoVideo.muted = (val == 0);
        updateVolumeIcon(val, demoVideo.muted);
    });

    volumeBtn.addEventListener('click', () => {
        demoVideo.muted = !demoVideo.muted;
        updateVolumeIcon(volumeSlider.value, demoVideo.muted);
    });

    // Fullscreen control
    fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            demoVideo.requestFullscreen().catch(err => {
                console.error(`Fullscreen request failed: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    });

    // Dismiss modal on clicking background overlay
    videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) {
            closeVideoModal();
        }
    });

    // Close modal on Escape press
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videoModal.classList.contains('active')) {
            closeVideoModal();
        }
    });
}

function openVideoModal(videoSrc, titleText) {
    if (!videoModal || !demoVideo) return;
    
    demoVideo.src = videoSrc;
    modalVideoTitle.innerText = titleText;
    videoModal.classList.add('active');
    
    // Auto play video
    demoVideo.play().catch(err => console.log("Autoplay blocked by browser user settings."));
    
    // Prevent background scrolling
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    if (!videoModal || !demoVideo) return;
    
    demoVideo.pause();
    demoVideo.src = "";
    videoModal.classList.remove('active');
    
    // Reset control metrics
    videoProgress.style.width = '0%';
    
    // Enable background scrolling
    document.body.style.overflow = '';
}

function togglePlay() {
    if (demoVideo.paused) {
        demoVideo.play();
    } else {
        demoVideo.pause();
    }
}

function updateVideoProgress() {
    const cur = demoVideo.currentTime;
    const dur = demoVideo.duration || 0;
    const progressPercent = (cur / dur) * 100;
    
    videoProgress.style.width = `${progressPercent}%`;
    
    // Format durations
    timeDisplay.innerText = `${formatTime(cur)} / ${formatTime(dur)}`;
}

function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function seekVideo(e) {
    const rect = videoProgressContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const duration = demoVideo.duration;
    
    if (duration) {
        demoVideo.currentTime = (clickX / width) * duration;
    }
}

function updateVolumeIcon(vol, isMuted) {
    if (isMuted || vol == 0) {
        volumeBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
    } else if (vol < 0.5) {
        volumeBtn.innerHTML = '<i class="fa-solid fa-volume-low"></i>';
    } else {
        volumeBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
    }
}

/* --------------------------------------------------------------------------
   3. Certificate Lightbox Gallery Logic
   -------------------------------------------------------------------------- */
let certLightbox, lightboxImg, lightboxCaption;
let currentCertIdx = 0;

const certificatesList = [
    { src: 'certificates/cert-1.jpeg', title: 'Learning Full Stack Development', issuer: 'Infosys Springboard' },
    { src: 'certificates/cert-2.jpeg', title: 'PostgreSQL Course Certification', issuer: 'Infosys Springboard' },
    { src: 'certificates/cert-3.jpeg', title: 'Diploma in MS Office (Word, Excel, PPT)', issuer: 'Tenkasi Campus Agency' },
    { src: 'certificates/cert-4.jpeg', title: 'Python Intermediate Certification', issuer: 'SoloLearn' },
    { src: 'certificates/cert-5.jpeg', title: 'Machine Learning (Beginner) Certification', issuer: 'SoloLearn' },
    { src: 'certificates/cert-6.jpeg', title: 'HTML, CSS, & JS for Beginners', issuer: 'IBM Skills Network' },
    { src: 'certificates/cert-7.jpeg', title: 'Continuous Integration & Delivery (DevOps)', issuer: 'Infosys Springboard' },
    { src: 'certificates/department_level_winner.jpeg', title: 'Department Hackathon Winner', issuer: 'J.P. College of Engineering (CSE Dept)' },
    { src: 'certificates/zoho_creator.jpeg', title: 'Zoho Creator Training', issuer: 'Zoho (Young Creators Program)' },
    { src: 'certificates/ai_green_skill.jpeg', title: 'AI Green Skills Workshop', issuer: 'Commonwealth of Learning / Microsoft' }
];

function initCertLightbox() {
    certLightbox = document.getElementById('cert-lightbox');
    lightboxImg = document.getElementById('lightbox-img');
    lightboxCaption = document.getElementById('lightbox-caption');

    if (!certLightbox) return;

    // Close when overlay is clicked
    certLightbox.addEventListener('click', (e) => {
        if (e.target === certLightbox) {
            closeCertLightbox();
        }
    });

    // Keyboard controls for convenience
    window.addEventListener('keydown', (e) => {
        if (certLightbox.classList.contains('active')) {
            if (e.key === 'ArrowLeft') {
                prevCert();
            } else if (e.key === 'ArrowRight') {
                nextCert();
            } else if (e.key === 'Escape') {
                closeCertLightbox();
            }
        }
    });
}

function openCertLightbox(idx) {
    if (!certLightbox || !lightboxImg) return;
    
    currentCertIdx = idx;
    updateLightboxContent();
    certLightbox.classList.add('active');
    
    // Prevent background scrolling
    document.body.style.overflow = 'hidden';
}

function closeCertLightbox() {
    if (!certLightbox) return;
    
    certLightbox.classList.remove('active');
    // Enable background scrolling
    document.body.style.overflow = '';
}

function updateLightboxContent() {
    const cert = certificatesList[currentCertIdx];
    lightboxImg.src = cert.src;
    lightboxCaption.innerHTML = `<strong>${cert.title}</strong><br><span style="font-size:0.9rem; color:#a1a1aa;">${cert.issuer}</span>`;
}

function prevCert() {
    currentCertIdx = (currentCertIdx - 1 + certificatesList.length) % certificatesList.length;
    updateLightboxContent();
}

function nextCert() {
    currentCertIdx = (currentCertIdx + 1) % certificatesList.length;
    updateLightboxContent();
}

/* --------------------------------------------------------------------------
   4. Contact Form Submission (Mock Handler with Premium Micro-interactions)
   -------------------------------------------------------------------------- */
function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    const btnSuccess = submitBtn.querySelector('.btn-success');

    // Form inputs
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value;

    if (!name || !email || !subject || !message) return;

    // Show Loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'flex';

    // Simulate standard SMTP server delays (1.5s)
    setTimeout(() => {
        btnLoader.style.display = 'none';
        btnSuccess.style.display = 'flex';
        
        // Glow effect on button
        submitBtn.style.boxShadow = '0 0 25px #22c55e';
        submitBtn.style.borderColor = '#22c55e';
        submitBtn.style.backgroundColor = '#22c55e';

        // Clear values
        form.reset();

        // Revert submit button back to normal after 3 seconds
        setTimeout(() => {
            btnSuccess.style.display = 'none';
            btnText.style.display = 'flex';
            submitBtn.disabled = false;
            submitBtn.style.boxShadow = '';
            submitBtn.style.borderColor = '';
            submitBtn.style.backgroundColor = '';
        }, 3000);

    }, 1500);
}

/* --------------------------------------------------------------------------
   5. Light / Dark Theme Toggle (Persistent via localStorage)
   -------------------------------------------------------------------------- */
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    // Check saved preference
    const savedTheme = localStorage.getItem('portfolio-theme');
    
    // Default to dark mode if not specified
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        document.body.classList.remove('light-theme');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        
        const isLight = document.body.classList.contains('light-theme');
        if (isLight) {
            localStorage.setItem('portfolio-theme', 'light');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        } else {
            localStorage.setItem('portfolio-theme', 'dark');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        }
    });
}
