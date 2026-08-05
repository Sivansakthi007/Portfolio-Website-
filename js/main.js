/* ==========================================================================
   Core Website Logic & Interactions - js/main.js
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize EmailJS with Public Key (Requirement 3)
    if (typeof emailjs !== 'undefined') {
        emailjs.init({
            publicKey: 'CMLa9LWjvAOhOJLLJ'
        });
    } else {
        console.error('EmailJS SDK was not loaded correctly.');
    }

    initTheme();
    initNavigation();
    initVideoModal();
    initCertLightbox();
    initSocialSidebar();
});

/* --------------------------------------------------------------------------
   1. Navigation: Mobile Menu, Scroll Progress, Active Links
   -------------------------------------------------------------------------- */
function initNavigation() {
    const floatingMenuBtn = document.getElementById('floating-menu-btn');
    const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const drawerLinks = document.querySelectorAll('.drawer-menu-item');
    const navLinks = document.querySelectorAll('.nav-link');
    const scrollProgressBar = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    // Toggle Mobile menu drawer state
    function toggleMobileMenu(forceClose = false) {
        let isOpening = false;
        if (forceClose) {
            if (floatingMenuBtn) floatingMenuBtn.classList.remove('active');
            if (mobileMenuDrawer) mobileMenuDrawer.classList.remove('active');
            if (mobileMenuOverlay) mobileMenuOverlay.classList.remove('active');
            document.body.style.overflow = '';
        } else {
            if (!floatingMenuBtn) return;
            const isActive = floatingMenuBtn.classList.toggle('active');
            if (mobileMenuDrawer) mobileMenuDrawer.classList.toggle('active');
            if (mobileMenuOverlay) mobileMenuOverlay.classList.toggle('active');
            isOpening = isActive;
            if (isActive) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        }
        
        // Reset scroll position of drawer when opening
        if (isOpening && mobileMenuDrawer) {
            mobileMenuDrawer.scrollTop = 0;
            mobileMenuDrawer.style.setProperty('--drawer-scroll', '0px');
        }
    }

    if (floatingMenuBtn) {
        floatingMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMobileMenu();
        });
    }

    // Close Mobile menu when clicking overlay
    if (mobileMenuOverlay) {
        mobileMenuOverlay.addEventListener('click', () => {
            toggleMobileMenu(true);
        });
    }

    // Close mobile menu and reset scrolling when screen is resized above mobile breakpoint
    window.addEventListener('resize', () => {
        if (window.innerWidth > 992) {
            toggleMobileMenu(true);
        }
    });

    // Handle ripple effect and auto-scroll/auto-close on drawer items
    drawerLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Ripple animation coordinates
            const rect = this.getBoundingClientRect();
            const circle = document.createElement('span');
            const diameter = Math.max(rect.width, rect.height);
            const radius = diameter / 2;

            circle.style.width = circle.style.height = `${diameter}px`;
            circle.style.left = `${e.clientX - rect.left - radius}px`;
            circle.style.top = `${e.clientY - rect.top - radius}px`;
            circle.classList.add('ripple');

            // Clear previous ripples
            const existingRipple = this.querySelector('.ripple');
            if (existingRipple) {
                existingRipple.remove();
            }

            this.appendChild(circle);

            // Auto-close menu after selecting an item with a minor delay for animation visibility
            setTimeout(() => {
                toggleMobileMenu(true);
            }, 300);
        });
    });

    // Track scroll events (Progress Bar, Back to Top, Parallax offset)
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

        // Subtle scroll parallax for the floating menu button
        if (floatingMenuBtn) {
            const parallaxVal = Math.min(window.scrollY * 0.04, 15);
            document.documentElement.style.setProperty('--scroll-offset', `${parallaxVal}px`);
        }
    });

    // Scroll parallax within drawer scroll itself
    if (mobileMenuDrawer) {
        mobileMenuDrawer.addEventListener('scroll', () => {
            const drawerScroll = mobileMenuDrawer.scrollTop;
            mobileMenuDrawer.style.setProperty('--drawer-scroll', `${drawerScroll}px`);
        });
    }

    // Intersection Observer for Active menu link highlights (both desktop and mobile drawer)
    const sections = document.querySelectorAll('section[id]');
    const observerOptions = {
        root: null,
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                
                // Highlight desktop links
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });

                // Highlight mobile drawer links
                drawerLinks.forEach(link => {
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
/* --------------------------------------------------------------------------
   4. Contact Form Submission (EmailJS Integration - Requirement 4)
   -------------------------------------------------------------------------- */
function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    if (!form || !submitBtn) return;

    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    const btnSuccess = submitBtn.querySelector('.btn-success');

    // Form inputs (Requirement 13 - verify they are present and trimmed)
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');

    if (!nameInput || !emailInput || !subjectInput || !messageInput) {
        showToast('Form structure is incomplete.', 'error');
        return;
    }

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !email || !subject || !message) {
        showToast('Please fill in all fields.', 'error');
        return;
    }

    // Show Loading state (Requirement 7)
    submitBtn.disabled = true;
    if (btnText) btnText.style.display = 'none';
    if (btnLoader) btnLoader.style.display = 'flex';

    // Verify EmailJS is loaded
    if (typeof emailjs === 'undefined') {
        showToast('Email service is currently offline. Please try again later.', 'error');
        if (btnLoader) btnLoader.style.display = 'none';
        if (btnText) btnText.style.display = 'flex';
        submitBtn.disabled = false;
        return;
    }

    // Inject time parameter dynamically (Requirement 6)
    let timeInput = form.querySelector('input[name="time"]');
    if (!timeInput) {
        timeInput = document.createElement('input');
        timeInput.type = 'hidden';
        timeInput.name = 'time';
        form.appendChild(timeInput);
    }
    timeInput.value = new Date().toLocaleString();

    // Send Form via EmailJS API (Requirement 4 & 5)
    emailjs.sendForm('service_oe1smms', 'template_wxy76ec', form)
        .then(() => {
            // Restore button loader state
            if (btnLoader) btnLoader.style.display = 'none';
            if (btnSuccess) btnSuccess.style.display = 'flex';
            
            // Premium glow and success feedback on submit button
            submitBtn.style.boxShadow = '0 0 25px #22c55e';
            submitBtn.style.borderColor = '#22c55e';
            submitBtn.style.backgroundColor = '#22c55e';

            // Show Toast Success Notification (Requirement 8)
            showToast('Thank you! Your message has been sent successfully.', 'success');

            // Reset the form values (Requirement 4)
            form.reset();

            // Revert submit button back to normal after 3 seconds
            setTimeout(() => {
                if (btnSuccess) btnSuccess.style.display = 'none';
                if (btnText) btnText.style.display = 'flex';
                submitBtn.disabled = false;
                submitBtn.style.boxShadow = '';
                submitBtn.style.borderColor = '';
                submitBtn.style.backgroundColor = '';
            }, 3000);
        })
        .catch((error) => {
            console.error('EmailJS Form Send Error:', error);
            
            // Revert loading state on error
            if (btnLoader) btnLoader.style.display = 'none';
            if (btnText) btnText.style.display = 'flex';
            submitBtn.disabled = false;

            // Show Toast Error Notification (Requirement 9)
            showToast('Failed to send message. Please try again.', 'error');
        });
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

/* --------------------------------------------------------------------------
   6. Modern Glassmorphic Toast Notification System (Requirement 8 & 9)
   -------------------------------------------------------------------------- */
function showToast(message, type = 'success') {
    // Check if container exists, if not create it
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
        
        // Inject toast styles dynamically if not already present
        if (!document.getElementById('toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `
                .toast-container {
                    position: fixed;
                    bottom: 2rem;
                    right: 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    z-index: 9999;
                    max-width: 420px;
                    width: calc(100% - 4rem);
                    pointer-events: none;
                }
                .toast-item {
                    pointer-events: auto;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1rem 1.25rem;
                    border-radius: 12px;
                    background: rgba(18, 18, 23, 0.85);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                    color: #f3f4f6;
                    font-family: 'Inter', -apple-system, sans-serif;
                    transform: translateY(20px);
                    opacity: 0;
                    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                }
                body.light-theme .toast-item {
                    background: rgba(255, 255, 255, 0.9);
                    border: 1px solid rgba(0, 0, 0, 0.06);
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
                    color: #1f2937;
                }
                .toast-item.active {
                    transform: translateY(0);
                    opacity: 1;
                }
                .toast-icon {
                    font-size: 1.25rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }
                .toast-item.success .toast-icon {
                    color: #22c55e;
                }
                .toast-item.error .toast-icon {
                    color: #ef4444;
                }
                .toast-message {
                    font-size: 0.9rem;
                    font-weight: 500;
                    line-height: 1.4;
                    margin: 0;
                }
                .toast-close {
                    background: none;
                    border: none;
                    color: #9ca3af;
                    cursor: pointer;
                    font-size: 1rem;
                    padding: 4px;
                    margin-left: auto;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: color 0.2s ease;
                }
                body.light-theme .toast-close {
                    color: #6b7280;
                }
                .toast-close:hover {
                    color: #f3f4f6;
                }
                body.light-theme .toast-close:hover {
                    color: #111827;
                }
                @media (max-width: 576px) {
                    .toast-container {
                        bottom: 1.5rem;
                        right: 1rem;
                        left: 1rem;
                        width: auto;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Create Toast Item
    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;
    
    // Choose icon based on type (FontAwesome loaded in header)
    const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="${iconClass}"></i>
        </div>
        <div class="toast-content">
            <p class="toast-message">${message}</p>
        </div>
        <button class="toast-close" aria-label="Close notification">
            <i class="fa-solid fa-xmark"></i>
        </button>
    `;

    // Append toast to the container
    container.appendChild(toast);

    // Trigger animation frame delay
    setTimeout(() => {
        toast.classList.add('active');
    }, 10);

    // Setup close button click listener
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        dismissToast(toast);
    });

    // Auto dismiss after 4 seconds
    setTimeout(() => {
        dismissToast(toast);
    }, 4000);
}

function dismissToast(toast) {
    if (!toast) return;
    toast.classList.remove('active');
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = '0';
    setTimeout(() => {
        toast.remove();
    }, 400);
}

/* --------------------------------------------------------------------------
   8. Slide-out Floating Social Sidebar
   -------------------------------------------------------------------------- */
function initSocialSidebar() {
    const sidebarContainer = document.getElementById('social-sidebar-container');
    const sidebarToggle = document.getElementById('social-sidebar-toggle');
    const sidebarItems = document.querySelectorAll('.social-sidebar-item');

    if (!sidebarContainer || !sidebarToggle) return;

    // Toggle sidebar state
    function toggleSidebar() {
        const isCollapsed = sidebarContainer.classList.toggle('collapsed');
        sidebarToggle.setAttribute('aria-expanded', !isCollapsed);
        
        // Update chevron icon direction
        const icon = sidebarToggle.querySelector('i');
        if (icon) {
            if (isCollapsed) {
                icon.className = 'fa-solid fa-chevron-right';
            } else {
                icon.className = 'fa-solid fa-chevron-left';
            }
        }
    }

    // Toggle click event
    sidebarToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSidebar();
    });

    // Auto collapse on link selection (specifically for mobile)
    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebarContainer.classList.add('collapsed');
                sidebarToggle.setAttribute('aria-expanded', 'false');
                const icon = sidebarToggle.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-chevron-right';
            }
        });
    });

    // Close on click outside (premium UX)
    document.addEventListener('click', (e) => {
        if (!sidebarContainer.contains(e.target) && !sidebarContainer.classList.contains('collapsed')) {
            sidebarContainer.classList.add('collapsed');
            sidebarToggle.setAttribute('aria-expanded', 'false');
            const icon = sidebarToggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-chevron-right';
        }
    });

    // Close on Escape key press (accessibility)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !sidebarContainer.classList.contains('collapsed')) {
            sidebarContainer.classList.add('collapsed');
            sidebarToggle.setAttribute('aria-expanded', 'false');
            const icon = sidebarToggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-chevron-right';
            sidebarToggle.focus();
        }
    });
}

