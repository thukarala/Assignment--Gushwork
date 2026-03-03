/**
 * Gushwork Assignment - JavaScript
 * Handles sticky header and interactive carousel
 */

// ========================================
// Sticky Header Functionality
// ========================================

const stickyHeader = document.getElementById('sticky-header');
const mainNav = document.getElementById('main-nav');
let headerOffset = mainNav.offsetTop;

/**
 * Handle sticky header on scroll
 * Shows sticky header when scrolling beyond the main navigation
 */
function handleStickyHeader() {
    if (window.scrollY > headerOffset) {
        stickyHeader.classList.add('show');
    } else {
        stickyHeader.classList.remove('show');
    }
}

// Add scroll event listener with throttling for better performance
let scrollTimeout;
window.addEventListener('scroll', function() {
    if (scrollTimeout) {
        window.cancelAnimationFrame(scrollTimeout);
    }
    scrollTimeout = window.requestAnimationFrame(handleStickyHeader);
});

// ========================================
// Image Carousel Functionality
// ========================================

class Carousel {
    constructor() {
        // DOM Elements
        this.track = document.querySelector('.carousel-track');
        this.slides = document.querySelectorAll('.carousel-slide');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.indicators = document.querySelectorAll('.indicator');

        // State
        this.currentIndex = 0;
        this.slideCount = this.slides.length;
        this.autoPlayInterval = null;
        this.isTransitioning = false;

        // Initialize
        this.init();
    }

    /**
     * Initialize carousel
     */
    init() {
        this.addEventListeners();
        this.startAutoPlay();
        this.updateCarousel();
    }

    /**
     * Add event listeners to controls
     */
    addEventListeners() {
        this.prevBtn.addEventListener('click', () => this.prevSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());

        // Indicator buttons
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prevSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
        });

        // Pause auto-play on hover
        this.track.parentElement.addEventListener('mouseenter', () => {
            this.stopAutoPlay();
        });

        this.track.parentElement.addEventListener('mouseleave', () => {
            this.startAutoPlay();
        });

        // Touch support for mobile
        let touchStartX = 0;
        let touchEndX = 0;

        this.track.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            this.stopAutoPlay();
        });

        this.track.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe();
            this.startAutoPlay();
        });

        const handleSwipe = () => {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    this.nextSlide();
                } else {
                    this.prevSlide();
                }
            }
        };

        this.handleSwipe = handleSwipe;
    }

    /**
     * Navigate to previous slide
     */
    prevSlide() {
        if (this.isTransitioning) return;
        this.currentIndex = (this.currentIndex - 1 + this.slideCount) % this.slideCount;
        this.updateCarousel();
    }

    /**
     * Navigate to next slide
     */
    nextSlide() {
        if (this.isTransitioning) return;
        this.currentIndex = (this.currentIndex + 1) % this.slideCount;
        this.updateCarousel();
    }

    /**
     * Go to specific slide
     */
    goToSlide(index) {
        if (this.isTransitioning) return;
        this.currentIndex = index;
        this.updateCarousel();
    }

    /**
     * Update carousel display
     */
    updateCarousel() {
        this.isTransitioning = true;

        // Calculate translation
        const offset = -this.currentIndex * 100;
        this.track.style.transform = `translateX(${offset}%)`;

        // Update indicators
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentIndex);
        });

        // Allow next transition after animation completes
        setTimeout(() => {
            this.isTransitioning = false;
        }, 500);
    }

    /**
     * Start auto-play
     */
    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            this.nextSlide();
        }, 5000); // Change slide every 5 seconds
    }

    /**
     * Stop auto-play
     */
    stopAutoPlay() {
        clearInterval(this.autoPlayInterval);
    }
}

// ========================================
// Mobile Menu Toggle
// ========================================

const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle) {
    menuToggle.addEventListener('click', function() {
        navLinks.classList.toggle('active');
        this.classList.toggle('active');
    });

    // Close menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuToggle.classList.remove('active');
        });
    });
}

// ========================================
// Initialize on DOM Ready
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize carousel
    const carousel = new Carousel();

    // Smooth scroll behavior for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Add loading class to body when page is loaded
    document.body.classList.add('loaded');

    // Log initialization
    console.log('Gushwork Assignment: Carousel and sticky header initialized');
});

// ========================================
// Performance Optimization
// ========================================

/**
 * Lazy load images for better performance
 */
function lazyLoadImages() {
    const images = document.querySelectorAll('img');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => {
        imageObserver.observe(img);
    });
}

// Initialize lazy loading if supported
if ('IntersectionObserver' in window) {
    lazyLoadImages();
}

// ========================================
// Accessibility Enhancements
// ========================================

/**
 * Announce carousel changes for screen readers
 */
const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.setAttribute('aria-atomic', 'true');
announcer.style.position = 'absolute';
announcer.style.left = '-10000px';
announcer.style.width = '1px';
announcer.style.height = '1px';
announcer.style.overflow = 'hidden';
document.body.appendChild(announcer);

function announceSlide(index) {
    announcer.textContent = `Slide ${index + 1} of ${document.querySelectorAll('.carousel-slide').length}`;
}
