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

    // Hero navigation arrows
    const heroPrevBtn = document.getElementById('hero-prev');
    const heroNextBtn = document.getElementById('hero-next');

    if (heroPrevBtn) {
        heroPrevBtn.addEventListener('click', function() {
            prevSlide();
            resetAutoSlide();
        });
    }

    if (heroNextBtn) {
        heroNextBtn.addEventListener('click', function() {
            nextSlide();
            resetAutoSlide();
        });
    }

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

    // Gallery Lightbox dengan Album
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const galleryItems = document.querySelectorAll('.gallery-item');

    let currentAlbumIndex = 0;
    let currentImageInAlbum = 0;

    // Album untuk setiap gallery item (3 gambar setiap satu)
    // Nanti boleh tukar nama fail bila ada gambar sebenar
    const galleryAlbums = [
        {
            title: 'Ruang Menunggu',
            images: ['img/2.png', 'img/2.png', 'img/2.png']
        },
        {
            title: 'Pemandangan Luar',
            images: ['img/1.png', 'img/1.png', 'img/1.png']
        },
        {
            title: 'Kaunter Pendaftaran',
            images: ['img/3.png', 'img/3.png', 'img/3.png']
        },
        {
            title: 'Bilik Konsultasi',
            images: ['img/4.png', 'img/4.png', 'img/4.png']
        },
        {
            title: 'Bilik Rawatan',
            images: ['img/5.png', 'img/5.png', 'img/5.png']
        },
        {
            title: 'Kaunter Farmasi',
            images: ['img/6.png', 'img/6.png', 'img/6.png']
        },
        {
            title: 'Bilik Farmasi',
            images: ['img/7.png', 'img/7.png', 'img/7.png']
        }
    ];

    // Open lightbox dengan album tertentu
    function openLightbox(albumIndex) {
        currentAlbumIndex = albumIndex;
        currentImageInAlbum = 0;
        updateLightboxImage();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Close lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Update lightbox image
    function updateLightboxImage() {
        const album = galleryAlbums[currentAlbumIndex];
        const imageSrc = album.images[currentImageInAlbum];
        lightboxImg.src = imageSrc;
        lightboxImg.alt = album.title;
        lightboxCaption.textContent = album.title;
        lightboxCounter.textContent = (currentImageInAlbum + 1) + ' / ' + album.images.length;
    }

    // Next image dalam album sahaja
    function nextImage() {
        const album = galleryAlbums[currentAlbumIndex];
        currentImageInAlbum++;
        if (currentImageInAlbum >= album.images.length) {
            currentImageInAlbum = 0;
        }
        updateLightboxImage();
    }

    // Previous image dalam album sahaja
    function prevImage() {
        const album = galleryAlbums[currentAlbumIndex];
        currentImageInAlbum--;
        if (currentImageInAlbum < 0) {
            currentImageInAlbum = album.images.length - 1;
        }
        updateLightboxImage();
    }

    // Click on gallery items
    galleryItems.forEach(function(item, index) {
        item.addEventListener('click', function() {
            openLightbox(index);
        });
    });

    // Close button only
    lightboxClose.addEventListener('click', closeLightbox);

    // Navigation buttons
    lightboxNext.addEventListener('click', nextImage);
    lightboxPrev.addEventListener('click', prevImage);

    // Keyboard navigation (arrow keys only, no Escape)
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'ArrowRight') {
            nextImage();
        } else if (e.key === 'ArrowLeft') {
            prevImage();
        }
    });

    // Features Pill Autoplay with Progress Animation
    const featureItems = document.querySelectorAll('.feature-item');
    let currentFeature = 0;
    const featureInterval = 5000; // 5 seconds (sama dengan CSS animation duration)
    let featureAutoplay;

    function resetAnimation(element) {
        // Force restart animation dengan remove dan add class
        element.classList.remove('active');

        // Reset progress bar dan text overlay animations
        const progressBar = element.querySelector('.progress-bar');
        const contentWhite = element.querySelector('.feature-content-white');

        if (progressBar) {
            progressBar.style.animation = 'none';
            progressBar.offsetHeight; // Force reflow
            progressBar.style.animation = '';
        }

        if (contentWhite) {
            contentWhite.style.animation = 'none';
            contentWhite.offsetHeight; // Force reflow
            contentWhite.style.animation = '';
        }

        void element.offsetWidth; // Force reflow
        element.classList.add('active');
    }

    function nextFeature() {
        // Remove active from current
        featureItems[currentFeature].classList.remove('active');

        // Move to next
        currentFeature++;
        if (currentFeature >= featureItems.length) {
            currentFeature = 0;
        }

        // Add active to new current (animation akan start automatically)
        featureItems[currentFeature].classList.add('active');
    }

    // Start autoplay
    function startFeatureAutoplay() {
        if (featureItems.length > 0) {
            // Reset animation untuk first item
            resetAnimation(featureItems[currentFeature]);
            featureAutoplay = setInterval(nextFeature, featureInterval);
        }
    }

    startFeatureAutoplay();

    // Click on feature item to select it
    featureItems.forEach(function(item, index) {
        item.addEventListener('click', function() {
            // Clear interval dan restart
            clearInterval(featureAutoplay);

            featureItems[currentFeature].classList.remove('active');
            currentFeature = index;

            // Reset animation for clicked item
            resetAnimation(item);

            // Restart autoplay
            featureAutoplay = setInterval(nextFeature, featureInterval);
        });
    });
});
