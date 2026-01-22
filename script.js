// Klinik Anda - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Smooth scroll for anchor links
    const anchors = document.querySelectorAll('a[href^="#"]');

    anchors.forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // CTA button click handler
    const ctaButton = document.querySelector('.btn-cta');
    if (ctaButton) {
        ctaButton.addEventListener('click', function() {
            alert('Fungsi tempahan akan datang tidak lama lagi!');
        });
    }

    // Hero Autoslide
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dots .dot');
    let currentSlide = 0;
    const slideInterval = 4000; // 4 seconds
    const transitionDuration = 500; // 0.5s dalam milliseconds

    // Reset semua slides ke state asal
    function resetAllSlides() {
        slides.forEach(function(slide, index) {
            slide.classList.remove('slide-left', 'slide-right', 'drag-visible');
            slide.style.transform = '';
            if (index === currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });
        // Update dots
        dots.forEach(function(dot, index) {
            if (index === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function nextSlide() {
        const prevIndex = currentSlide;
        currentSlide++;
        if (currentSlide >= slides.length) {
            currentSlide = 0;
        }

        // Reset semua dulu
        slides.forEach(function(slide, index) {
            slide.classList.remove('slide-left', 'slide-right', 'drag-visible');
            slide.style.transform = '';
            slide.classList.remove('active');
        });

        // Previous slide keluar ke kiri
        slides[prevIndex].classList.add('slide-left');

        // New slide masuk
        slides[currentSlide].classList.add('active');

        // Update dots
        dots.forEach(function(dot, index) {
            dot.classList.toggle('active', index === currentSlide);
        });

        // Cleanup selepas transition selesai
        setTimeout(function() {
            slides[prevIndex].classList.remove('slide-left');
        }, transitionDuration);
    }

    function prevSlide() {
        const prevIndex = currentSlide;
        currentSlide--;
        if (currentSlide < 0) {
            currentSlide = slides.length - 1;
        }

        // Reset semua dulu
        slides.forEach(function(slide) {
            slide.classList.remove('slide-left', 'slide-right', 'drag-visible');
            slide.style.transform = '';
            slide.classList.remove('active');
        });

        // Previous slide keluar ke kanan
        slides[prevIndex].classList.add('slide-right');

        // New slide - set position dulu di kiri, then animate masuk
        slides[currentSlide].classList.add('slide-left');

        // Force reflow untuk trigger animation
        slides[currentSlide].offsetHeight;

        slides[currentSlide].classList.remove('slide-left');
        slides[currentSlide].classList.add('active');

        // Update dots
        dots.forEach(function(dot, index) {
            dot.classList.toggle('active', index === currentSlide);
        });

        // Cleanup selepas transition selesai
        setTimeout(function() {
            slides[prevIndex].classList.remove('slide-right');
        }, transitionDuration);
    }

    // Auto slide
    let autoSlide = setInterval(nextSlide, slideInterval);

    // Reset auto slide timer function
    function resetAutoSlide() {
        clearInterval(autoSlide);
        autoSlide = setInterval(nextSlide, slideInterval);
    }

    // Click on dots to change slide
    dots.forEach(function(dot, index) {
        dot.addEventListener('click', function() {
            if (index === currentSlide) return;

            if (index > currentSlide) {
                // Going forward
                const prevIndex = currentSlide;
                currentSlide = index;
                slides[prevIndex].classList.remove('active');
                slides[prevIndex].classList.add('slide-left');
                slides[currentSlide].classList.add('active');
                dots[prevIndex].classList.remove('active');
                dots[currentSlide].classList.add('active');
            } else {
                // Going backward
                const prevIndex = currentSlide;
                currentSlide = index;
                slides[prevIndex].classList.remove('active');
                slides[prevIndex].classList.add('slide-right');
                slides[currentSlide].classList.add('slide-left');
                slides[currentSlide].offsetHeight; // Force reflow
                slides[currentSlide].classList.remove('slide-left');
                slides[currentSlide].classList.add('active');
                dots[prevIndex].classList.remove('active');
                dots[currentSlide].classList.add('active');
            }

            resetAutoSlide();
        });
    });

    // Touch/Swipe & Mouse Drag support untuk hero slides
    const heroSlides = document.querySelector('.hero-slides');
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    const minSwipeDistance = 50;

    // Get next and previous slide index
    function getNextSlideIndex() {
        return currentSlide >= slides.length - 1 ? 0 : currentSlide + 1;
    }

    function getPrevSlideIndex() {
        return currentSlide <= 0 ? slides.length - 1 : currentSlide - 1;
    }

    // Update slide positions during drag
    function updateSlidePositions(deltaX) {
        const currentSlideEl = slides[currentSlide];
        const nextSlideEl = slides[getNextSlideIndex()];
        const prevSlideEl = slides[getPrevSlideIndex()];
        const slideWidth = heroSlides.offsetWidth;

        // Move current slide
        currentSlideEl.style.transform = `translateX(${deltaX}px)`;

        // Show and position next/prev slides
        if (deltaX < 0) {
            // Dragging left - show next slide on right
            nextSlideEl.classList.add('drag-visible');
            nextSlideEl.style.transform = `translateX(${slideWidth + deltaX}px)`;
            prevSlideEl.classList.remove('drag-visible');
            prevSlideEl.style.transform = 'translateX(-100%)';
        } else if (deltaX > 0) {
            // Dragging right - show prev slide on left
            prevSlideEl.classList.add('drag-visible');
            prevSlideEl.style.transform = `translateX(${-slideWidth + deltaX}px)`;
            nextSlideEl.classList.remove('drag-visible');
            nextSlideEl.style.transform = 'translateX(100%)';
        }
    }

    // Reset all slide positions
    function resetSlidePositions() {
        slides.forEach(function(slide) {
            slide.style.transform = '';
            slide.classList.remove('drag-visible');
        });
    }

    // Start drag
    function startDrag(x) {
        isDragging = true;
        startX = x;
        currentX = x;
        heroSlides.classList.add('dragging');
        heroSlides.style.cursor = 'grabbing';
        clearInterval(autoSlide);
    }

    // During drag
    function duringDrag(x) {
        if (!isDragging) return;
        currentX = x;
        const deltaX = currentX - startX;
        updateSlidePositions(deltaX);
    }

    // End drag
    function endDrag() {
        if (!isDragging) return;
        isDragging = false;
        heroSlides.classList.remove('dragging');
        heroSlides.style.cursor = 'grab';

        const deltaX = currentX - startX;

        // Reset inline styles first
        resetSlidePositions();

        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX < 0) {
                // Swipe kiri - next slide
                nextSlide();
            } else {
                // Swipe kanan - previous slide
                prevSlide();
            }
        } else {
            // Jika tak cukup swipe distance, reset ke slide semasa
            resetAllSlides();
        }

        resetAutoSlide();
    }

    // Touch events (mobile)
    heroSlides.addEventListener('touchstart', function(e) {
        startDrag(e.changedTouches[0].screenX);
    }, { passive: true });

    heroSlides.addEventListener('touchmove', function(e) {
        duringDrag(e.changedTouches[0].screenX);
    }, { passive: true });

    heroSlides.addEventListener('touchend', function() {
        endDrag();
    }, { passive: true });

    // Mouse events (desktop)
    heroSlides.addEventListener('mousedown', function(e) {
        e.preventDefault();
        startDrag(e.screenX);
    });

    heroSlides.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        e.preventDefault();
        duringDrag(e.screenX);
    });

    heroSlides.addEventListener('mouseup', function() {
        endDrag();
    });

    heroSlides.addEventListener('mouseleave', function() {
        endDrag();
    });

    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(function(item) {
        const question = item.querySelector('.faq-question');

        question.addEventListener('click', function() {
            // Close other items
            faqItems.forEach(function(otherItem) {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });

            // Toggle current item
            item.classList.toggle('active');
        });
    });
});
