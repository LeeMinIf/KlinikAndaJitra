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

    // Hero Autoslide
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dots .dot');
    let currentSlide = 0;
    const slideInterval = 4000; // 4 seconds
    const transitionDuration = 500; // 0.5s dalam milliseconds
    let isAnimating = false; // Lock untuk elak klik laju-laju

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
        if (isAnimating) return;
        isAnimating = true;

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
            isAnimating = false;
        }, transitionDuration);
    }

    function prevSlide() {
        if (isAnimating) return;
        isAnimating = true;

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

        // New slide masuk dari kiri
        slides[currentSlide].style.transition = 'none';
        slides[currentSlide].style.transform = 'translateX(-100%)';
        slides[currentSlide].style.opacity = '1';

        // Force reflow
        slides[currentSlide].offsetHeight;

        // Animate masuk ke tengah
        slides[currentSlide].style.transition = '';
        slides[currentSlide].style.transform = 'translateX(0)';
        slides[currentSlide].classList.add('active');

        // Update dots
        dots.forEach(function(dot, index) {
            dot.classList.toggle('active', index === currentSlide);
        });

        // Cleanup selepas transition selesai
        setTimeout(function() {
            slides[prevIndex].classList.remove('slide-right');
            slides[currentSlide].style.transform = '';
            slides[currentSlide].style.opacity = '';
            isAnimating = false;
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

        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX < 0) {
                // Swipe kiri - next slide
                resetSlidePositions();
                nextSlide();
            } else {
                // Swipe kanan - previous slide (smooth transition)
                const prevIndex = currentSlide;
                const newIndex = currentSlide <= 0 ? slides.length - 1 : currentSlide - 1;

                // Enable transition untuk animate dari position semasa
                slides.forEach(function(slide) {
                    slide.style.transition = 'transform 0.3s ease-out';
                });

                // Animate ke position akhir
                slides[prevIndex].style.transform = 'translateX(100%)';
                slides[newIndex].style.transform = 'translateX(0)';
                slides[newIndex].classList.add('active');

                // Update state
                currentSlide = newIndex;

                // Update dots
                dots.forEach(function(dot, index) {
                    dot.classList.toggle('active', index === currentSlide);
                });

                // Cleanup selepas transition
                setTimeout(function() {
                    slides.forEach(function(slide) {
                        slide.style.transition = '';
                        slide.style.transform = '';
                        slide.classList.remove('drag-visible');
                    });
                    slides[prevIndex].classList.remove('active');
                    resetAllSlides();
                }, 300);
            }
        } else {
            // Jika tak cukup swipe distance, reset ke slide semasa
            slides.forEach(function(slide) {
                slide.style.transition = 'transform 0.3s ease-out';
            });
            slides[currentSlide].style.transform = 'translateX(0)';

            setTimeout(function() {
                resetSlidePositions();
                slides.forEach(function(slide) {
                    slide.style.transition = '';
                });
            }, 300);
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

    // Navigation buttons
    lightboxNext.addEventListener('click', nextImage);
    lightboxPrev.addEventListener('click', prevImage);

    // Flag untuk detect jenis lightbox
    let isInfographicLightbox = false;

    // Keyboard navigation (arrow keys only, no Escape)
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;
        if (isInfographicLightbox) return; // Skip untuk infographic

        if (e.key === 'ArrowRight') {
            nextImage();
        } else if (e.key === 'ArrowLeft') {
            prevImage();
        }
    });

    // Touch swipe for lightbox (mobile)
    let lightboxStartX = 0;
    let lightboxEndX = 0;

    lightbox.addEventListener('touchstart', function(e) {
        lightboxStartX = e.touches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchmove', function(e) {
        lightboxEndX = e.touches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function() {
        if (isInfographicLightbox) return; // Skip untuk infographic

        const diffX = lightboxStartX - lightboxEndX;
        const minSwipe = 50;

        if (Math.abs(diffX) > minSwipe) {
            if (diffX > 0) {
                nextImage(); // Swipe left = next
            } else {
                prevImage(); // Swipe right = prev
            }
        }
        lightboxStartX = 0;
        lightboxEndX = 0;
    }, { passive: true });

    // Infographic Card Lightbox
    const infographicCard = document.querySelector('.infographic-card');
    if (infographicCard) {
        infographicCard.style.cursor = 'pointer';
        infographicCard.addEventListener('click', function() {
            // Cari gambar yang visible mengikut breakpoint
            const width = window.innerWidth;
            let imgSrc = '';

            if (width <= 480) {
                const img = infographicCard.querySelector('.infographic-mobile-small');
                if (img) imgSrc = img.src;
            } else if (width <= 767) {
                const img = infographicCard.querySelector('.infographic-mobile-large');
                if (img) imgSrc = img.src;
            } else if (width <= 1023) {
                const img = infographicCard.querySelector('.infographic-tablet-portrait');
                if (img) imgSrc = img.src;
            } else if (width <= 1199) {
                const img = infographicCard.querySelector('.infographic-tablet-landscape');
                if (img) imgSrc = img.src;
            } else {
                const img = infographicCard.querySelector('.infographic-desktop');
                if (img) imgSrc = img.src;
            }

            if (imgSrc) {
                isInfographicLightbox = true;
                lightboxImg.src = imgSrc;
                lightboxImg.alt = 'Infographic Klinik Anda';
                lightboxCaption.textContent = 'Infographic Klinik Anda';
                lightboxCounter.textContent = '';
                // Hide nav buttons untuk infographic
                lightboxPrev.style.display = 'none';
                lightboxNext.style.display = 'none';
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    }

    // Close lightbox function
    function closeLightboxFn() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        lightboxPrev.style.display = '';
        lightboxNext.style.display = '';
        isInfographicLightbox = false;
    }

    lightboxClose.addEventListener('click', closeLightboxFn);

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

    // Tab content elements
    const tabContents = document.querySelectorAll('.tab-content');

    function showTabContent(index) {
        // Hide all tab contents
        tabContents.forEach(function(tab) {
            tab.classList.remove('active');
        });

        // Show corresponding tab content
        if (index === 0) {
            var kenapaKami = document.querySelector('.tab-kenapa-kami');
            if (kenapaKami) kenapaKami.classList.add('active');
        } else if (index === 1) {
            var penyerahanBorang = document.querySelector('.tab-penyerahan-borang');
            if (penyerahanBorang) penyerahanBorang.classList.add('active');
        }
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

        // Show corresponding tab content
        showTabContent(currentFeature);
    }

    // Check if desktop
    function isDesktop() {
        return window.innerWidth > 1024;
    }

    // Start autoplay
    let featureAutoplayStarted = false;
    function startFeatureAutoplay() {
        if (featureItems.length > 0 && !featureAutoplayStarted && isDesktop()) {
            featureAutoplayStarted = true;
            // Reset animation untuk first item
            resetAnimation(featureItems[currentFeature]);
            featureAutoplay = setInterval(nextFeature, featureInterval);
        }
    }

    // Don't start autoplay immediately - wait for scroll

    // Click on feature item to select it
    let featurePauseTimeout;
    featureItems.forEach(function(item, index) {
        item.addEventListener('click', function() {
            // Clear interval dan pause timeout
            clearInterval(featureAutoplay);
            clearTimeout(featurePauseTimeout);

            featureItems[currentFeature].classList.remove('active');
            currentFeature = index;

            // Reset animation for clicked item
            resetAnimation(item);

            // Show corresponding tab content
            showTabContent(currentFeature);

            // Pause 10 saat kemudian restart autoplay (desktop sahaja)
            if (isDesktop()) {
                featurePauseTimeout = setTimeout(function() {
                    featureAutoplay = setInterval(nextFeature, featureInterval);
                }, 10000);
            }
        });
    });

    // Handle resize - stop autoplay jika bukan desktop
    window.addEventListener('resize', function() {
        if (!isDesktop()) {
            clearInterval(featureAutoplay);
            clearTimeout(featurePauseTimeout);
            featureAutoplayStarted = false;
        }
    });

    // ===== TESTIMONIAL SLIDER (Infinite Loop) =====
    const testimonialTrack = document.querySelector('.testimonial-track');
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const testimonialPrev = document.getElementById('testimonial-prev');
    const testimonialNext = document.getElementById('testimonial-next');
    const testimonialDotsContainer = document.querySelector('.testimonial-dots');

    if (testimonialTrack && testimonialCards.length > 0) {
        let currentTestimonial = 0;
        let cardsPerView = 3;
        let totalSlides = Math.ceil(testimonialCards.length / cardsPerView);
        let isTransitioning = false;

        // Clone cards untuk infinite loop
        function setupInfiniteLoop() {
            // Clone first set of cards dan tambah di hujung
            for (let i = 0; i < cardsPerView; i++) {
                if (testimonialCards[i]) {
                    const clone = testimonialCards[i].cloneNode(true);
                    clone.classList.add('clone');
                    testimonialTrack.appendChild(clone);
                }
            }
        }

        setupInfiniteLoop();

        // Update cards per view based on screen size
        function updateCardsPerView() {
            const oldCardsPerView = cardsPerView;
            if (window.innerWidth <= 768) {
                cardsPerView = 1;
            } else if (window.innerWidth <= 1024) {
                cardsPerView = 2;
            } else {
                cardsPerView = 3;
            }
            totalSlides = Math.ceil(testimonialCards.length / cardsPerView);

            // Rebuild clones bila cardsPerView berubah
            if (oldCardsPerView !== cardsPerView) {
                // Remove old clones
                const clones = testimonialTrack.querySelectorAll('.clone');
                clones.forEach(function(clone) { clone.remove(); });

                // Add new clones
                for (let i = 0; i < cardsPerView; i++) {
                    if (testimonialCards[i]) {
                        const clone = testimonialCards[i].cloneNode(true);
                        clone.classList.add('clone');
                        testimonialTrack.appendChild(clone);
                    }
                }
            }

            createDots();
            goToSlide(Math.min(currentTestimonial, totalSlides - 1), true);
        }

        // Create dots
        function createDots() {
            testimonialDotsContainer.innerHTML = '';
            for (let i = 0; i < totalSlides; i++) {
                const dot = document.createElement('span');
                dot.classList.add('dot');
                if (i === currentTestimonial) dot.classList.add('active');
                dot.addEventListener('click', function() {
                    if (!isTransitioning) {
                        goToSlide(i);
                    }
                });
                testimonialDotsContainer.appendChild(dot);
            }
        }

        // Get card width
        function getCardWidth() {
            return testimonialCards[0].offsetWidth + 24; // width + gap (1.5rem = 24px)
        }

        // Go to slide
        function goToSlide(index, skipTransition) {
            currentTestimonial = index;
            const cardWidth = getCardWidth();
            const offset = index * cardsPerView * cardWidth;

            if (skipTransition) {
                testimonialTrack.style.transition = 'none';
            } else {
                testimonialTrack.style.transition = 'transform 0.5s ease';
            }

            testimonialTrack.style.transform = 'translateX(-' + offset + 'px)';

            // Update dots
            const dots = testimonialDotsContainer.querySelectorAll('.dot');
            dots.forEach(function(dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        // Next slide dengan infinite loop
        function nextTestimonialSlide() {
            if (isTransitioning) return;

            currentTestimonial++;
            const cardWidth = getCardWidth();
            const offset = currentTestimonial * cardsPerView * cardWidth;

            testimonialTrack.style.transition = 'transform 0.5s ease';
            testimonialTrack.style.transform = 'translateX(-' + offset + 'px)';

            // Update dots (wrap around untuk visual)
            const dots = testimonialDotsContainer.querySelectorAll('.dot');
            const visualIndex = currentTestimonial >= totalSlides ? 0 : currentTestimonial;
            dots.forEach(function(dot, i) {
                dot.classList.toggle('active', i === visualIndex);
            });

            // Bila sampai clone, reset ke awal tanpa animation
            if (currentTestimonial >= totalSlides) {
                isTransitioning = true;
                setTimeout(function() {
                    testimonialTrack.style.transition = 'none';
                    currentTestimonial = 0;
                    testimonialTrack.style.transform = 'translateX(0px)';
                    isTransitioning = false;
                }, 500);
            }
        }

        // Previous slide dengan infinite loop
        function prevTestimonialSlide() {
            if (isTransitioning) return;

            currentTestimonial--;

            if (currentTestimonial < 0) {
                // Jump ke clone position dulu (tanpa animation)
                isTransitioning = true;
                const cardWidth = getCardWidth();
                const cloneOffset = totalSlides * cardsPerView * cardWidth;

                testimonialTrack.style.transition = 'none';
                testimonialTrack.style.transform = 'translateX(-' + cloneOffset + 'px)';

                // Force reflow
                testimonialTrack.offsetHeight;

                // Kemudian animate ke slide terakhir
                currentTestimonial = totalSlides - 1;
                const offset = currentTestimonial * cardsPerView * cardWidth;

                testimonialTrack.style.transition = 'transform 0.5s ease';
                testimonialTrack.style.transform = 'translateX(-' + offset + 'px)';

                setTimeout(function() {
                    isTransitioning = false;
                }, 500);
            } else {
                goToSlide(currentTestimonial);
            }

            // Update dots
            const dots = testimonialDotsContainer.querySelectorAll('.dot');
            const visualIndex = currentTestimonial < 0 ? totalSlides - 1 : currentTestimonial;
            dots.forEach(function(dot, i) {
                dot.classList.toggle('active', i === visualIndex);
            });
        }

        // Event listeners
        if (testimonialNext) {
            testimonialNext.addEventListener('click', function() {
                if (!isTransitioning) {
                    nextTestimonialSlide();
                    resetAutoplay();
                }
            });
        }
        if (testimonialPrev) {
            testimonialPrev.addEventListener('click', function() {
                if (!isTransitioning) {
                    prevTestimonialSlide();
                    resetAutoplay();
                }
            });
        }

        // Initialize
        updateCardsPerView();
        window.addEventListener('resize', updateCardsPerView);

        // Auto slide testimonials
        let testimonialAutoplay = setInterval(nextTestimonialSlide, 5000);

        function resetAutoplay() {
            clearInterval(testimonialAutoplay);
            testimonialAutoplay = setInterval(nextTestimonialSlide, 5000);
        }

        // Pause on hover
        testimonialTrack.addEventListener('mouseenter', function() {
            clearInterval(testimonialAutoplay);
        });

        testimonialTrack.addEventListener('mouseleave', function() {
            if (!isTestimonialDragging) {
                testimonialAutoplay = setInterval(nextTestimonialSlide, 5000);
            }
        });

        // ===== DRAG/SWIPE FUNCTIONALITY =====
        let testimonialStartX = 0;
        let testimonialCurrentX = 0;
        let isTestimonialDragging = false;
        let testimonialDragOffset = 0;
        const testimonialMinSwipe = 50;

        // Get current translate position
        function getCurrentTranslate() {
            const style = window.getComputedStyle(testimonialTrack);
            const matrix = new DOMMatrixReadOnly(style.transform);
            return matrix.m41;
        }

        // Start drag
        function startTestimonialDrag(x) {
            if (isTransitioning) return;
            isTestimonialDragging = true;
            testimonialStartX = x;
            testimonialCurrentX = x;
            testimonialDragOffset = getCurrentTranslate();
            testimonialTrack.style.transition = 'none';
            testimonialTrack.style.cursor = 'grabbing';
            clearInterval(testimonialAutoplay);
        }

        // During drag
        function duringTestimonialDrag(x) {
            if (!isTestimonialDragging) return;
            testimonialCurrentX = x;
            const deltaX = testimonialCurrentX - testimonialStartX;
            testimonialTrack.style.transform = 'translateX(' + (testimonialDragOffset + deltaX) + 'px)';
        }

        // End drag
        function endTestimonialDrag() {
            if (!isTestimonialDragging) return;
            isTestimonialDragging = false;
            testimonialTrack.style.transition = 'transform 0.5s ease';
            testimonialTrack.style.cursor = 'grab';

            const deltaX = testimonialCurrentX - testimonialStartX;

            if (Math.abs(deltaX) > testimonialMinSwipe) {
                if (deltaX < 0) {
                    nextTestimonialSlide();
                } else {
                    prevTestimonialSlide();
                }
            } else {
                goToSlide(currentTestimonial);
            }

            resetAutoplay();
        }

        // Touch events (mobile)
        testimonialTrack.addEventListener('touchstart', function(e) {
            startTestimonialDrag(e.touches[0].clientX);
        }, { passive: true });

        testimonialTrack.addEventListener('touchmove', function(e) {
            if (isTestimonialDragging) {
                duringTestimonialDrag(e.touches[0].clientX);
            }
        }, { passive: true });

        testimonialTrack.addEventListener('touchend', function() {
            endTestimonialDrag();
        }, { passive: true });

        // Mouse events (desktop)
        testimonialTrack.addEventListener('mousedown', function(e) {
            e.preventDefault();
            startTestimonialDrag(e.screenX);
        });

        testimonialTrack.addEventListener('mousemove', function(e) {
            if (!isTestimonialDragging) return;
            e.preventDefault();
            duringTestimonialDrag(e.screenX);
        });

        testimonialTrack.addEventListener('mouseup', function() {
            endTestimonialDrag();
        });

        testimonialTrack.addEventListener('mouseleave', function() {
            if (isTestimonialDragging) {
                endTestimonialDrag();
            }
        });

        // Set grab cursor
        testimonialTrack.style.cursor = 'grab';
    }

    // ===== SCROLL ANIMATION FOR BADGES =====
    const trustBadge = document.querySelector('.trust-badge');
    const servicesBadge = document.querySelector('.services-badge');
    const testimonialBadge = document.querySelector('.testimonial-badge');
    let counterAnimated = false;

    // Counter animation function
    function animateCounter(element) {
        const target = parseInt(element.getAttribute('data-target'));
        const duration = 4000; // 4 seconds
        const startTime = performance.now();

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function for smooth effect
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(easeOutQuart * target);

            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target;
            }
        }

        requestAnimationFrame(updateCounter);
    }

    // Features pill element
    const featuresPill = document.querySelector('.features-pill');

    function checkBadgeVisibility() {
        // Trust badge (hero section)
        if (trustBadge) {
            const trustRect = trustBadge.getBoundingClientRect();
            if (trustRect.top < window.innerHeight * 0.85 && trustRect.bottom > 0) {
                trustBadge.classList.add('animate');

                // Start counter animation
                if (!counterAnimated) {
                    const counter = trustBadge.querySelector('.counter');
                    if (counter) {
                        animateCounter(counter);
                        counterAnimated = true;
                    }
                }
            }
        }

        // Features pill - start autoplay when visible
        if (featuresPill && !featureAutoplayStarted) {
            const featuresRect = featuresPill.getBoundingClientRect();
            if (featuresRect.top < window.innerHeight * 0.85 && featuresRect.bottom > 0) {
                startFeatureAutoplay();
            }
        }

        // Services badge
        if (servicesBadge) {
            const servicesRect = servicesBadge.getBoundingClientRect();
            if (servicesRect.top < window.innerHeight * 0.85 && servicesRect.bottom > 0) {
                servicesBadge.classList.add('animate');
            }
        }

        // Testimonial badge
        if (testimonialBadge) {
            const testimonialRect = testimonialBadge.getBoundingClientRect();
            if (testimonialRect.top < window.innerHeight * 0.85 && testimonialRect.bottom > 0) {
                testimonialBadge.classList.add('animate');
            }
        }
    }

    // Check on scroll
    window.addEventListener('scroll', checkBadgeVisibility);

    // Check on load (in case already in view)
    checkBadgeVisibility();
});

// ===== LEGAL MODAL =====
const legalContent = {
    privacy: {
        title: 'Dasar Privasi',
        content: `
            <p class="legal-date"><strong>Kemas kini terakhir:</strong> Januari 2026</p>

            <h3>1. Pengenalan</h3>
            <p>Klinik Anda 24 Jam Jitra ("kami", "klinik") komited untuk melindungi privasi dan kerahsiaan maklumat peribadi anda. Dasar Privasi ini menerangkan bagaimana kami mengumpul, menggunakan, mendedahkan dan melindungi maklumat peribadi anda.</p>

            <h3>2. Maklumat Yang Kami Kumpul</h3>
            <p>Kami mengumpul maklumat peribadi yang anda berikan secara langsung kepada kami, termasuk:</p>
            <ul>
                <li><strong>Maklumat Peribadi:</strong> Nama penuh, nombor kad pengenalan, tarikh lahir, jantina, alamat, nombor telefon dan alamat emel.</li>
                <li><strong>Maklumat Kesihatan:</strong> Sejarah perubatan, diagnosis, rawatan, preskripsi ubat, keputusan ujian makmal dan rekod kesihatan lain.</li>
                <li><strong>Maklumat Kewangan:</strong> Maklumat insurans, butiran pembayaran dan rekod bil.</li>
                <li><strong>Maklumat Temujanji:</strong> Tarikh, masa dan jenis perkhidmatan yang ditempah.</li>
            </ul>

            <h3>3. Penggunaan Maklumat</h3>
            <p>Maklumat peribadi anda digunakan untuk:</p>
            <ul>
                <li>Menyediakan perkhidmatan rawatan perubatan</li>
                <li>Menguruskan temujanji dan rekod pesakit</li>
                <li>Memproses pembayaran dan tuntutan insurans</li>
                <li>Berkomunikasi mengenai rawatan dan peringatan temujanji</li>
                <li>Mematuhi keperluan undang-undang dan peraturan</li>
            </ul>

            <h3>4. Pendedahan Maklumat</h3>
            <p>Kami mungkin mendedahkan maklumat peribadi anda kepada:</p>
            <ul>
                <li><strong>Penyedia Perkhidmatan Kesihatan:</strong> Doktor, jururawat dan kakitangan perubatan yang terlibat dalam rawatan anda.</li>
                <li><strong>Syarikat Insurans:</strong> Untuk memproses tuntutan insurans dengan kebenaran anda.</li>
                <li><strong>Pihak Berkuasa:</strong> Apabila dikehendaki oleh undang-undang atau untuk melindungi kepentingan kesihatan awam.</li>
            </ul>

            <h3>5. Keselamatan Maklumat</h3>
            <p>Kami mengambil langkah-langkah keselamatan yang sewajarnya untuk melindungi maklumat peribadi anda daripada akses tanpa kebenaran, pengubahsuaian, pendedahan atau pemusnahan.</p>

            <h3>6. Hak Anda</h3>
            <p>Anda mempunyai hak untuk:</p>
            <ul>
                <li>Mengakses rekod perubatan anda</li>
                <li>Meminta pembetulan maklumat yang tidak tepat</li>
                <li>Menarik balik kebenaran untuk penggunaan maklumat tertentu</li>
                <li>Meminta salinan rekod perubatan anda</li>
            </ul>

            <h3>7. Hubungi Kami</h3>
            <p>Untuk sebarang pertanyaan mengenai Dasar Privasi ini:</p>
            <p><strong>Klinik Anda 24 Jam Jitra</strong><br>
            No 75 & 75 Atas, Jalan Tanah Merah,<br>
            Taman Sri Halban, 06000 Jitra, Kedah<br>
            Telefon: 04-714 0771<br>
            E-mel: klinikandajitra@gmail.com</p>
        `
    },
    terms: {
        title: 'Terma Perkhidmatan',
        content: `
            <p class="legal-date"><strong>Kemas kini terakhir:</strong> Januari 2026</p>

            <h3>1. Pengenalan</h3>
            <p>Terma Perkhidmatan ini ("Terma") mengawal penggunaan perkhidmatan yang disediakan oleh Klinik Anda 24 Jam Jitra. Dengan menggunakan perkhidmatan kami, anda bersetuju untuk mematuhi Terma ini.</p>

            <h3>2. Perkhidmatan Kami</h3>
            <p>Klinik Anda 24 Jam Jitra menyediakan pelbagai perkhidmatan kesihatan termasuk:</p>
            <ul>
                <li>Rawatan kecemasan 24 jam</li>
                <li>Pemeriksaan kesihatan umum</li>
                <li>Perkhidmatan makmal dan diagnostik</li>
                <li>Penjagaan kesihatan ibu dan anak</li>
                <li>Perkhidmatan ultrasound</li>
                <li>Prosedur pembedahan kecil</li>
            </ul>

            <h3>3. Temujanji</h3>
            <ul>
                <li>Temujanji boleh dibuat melalui laman web, telefon atau WhatsApp.</li>
                <li>Sila hadir 10-15 minit sebelum waktu temujanji untuk pendaftaran.</li>
                <li>Jika anda tidak dapat hadir, sila maklumkan sekurang-kurangnya 2 jam sebelum waktu temujanji.</li>
                <li>Walk-in dialu-alukan tertakluk kepada ketersediaan.</li>
            </ul>

            <h3>4. Pembayaran</h3>
            <ul>
                <li>Pembayaran perlu dibuat selepas setiap rawatan atau perkhidmatan.</li>
                <li>Kami menerima tunai, kad kredit/debit dan e-wallet (Touch 'n Go, GrabPay, Boost).</li>
                <li>Tuntutan insurans dan panel korporat tertakluk kepada terma dan syarat masing-masing.</li>
            </ul>

            <h3>5. Tanggungjawab Pesakit</h3>
            <p>Sebagai pesakit, anda bertanggungjawab untuk:</p>
            <ul>
                <li>Memberikan maklumat peribadi dan perubatan yang tepat dan lengkap.</li>
                <li>Memaklumkan sebarang alahan atau reaksi ubat yang diketahui.</li>
                <li>Mengikuti arahan rawatan dan preskripsi yang diberikan.</li>
                <li>Membuat pembayaran mengikut terma yang ditetapkan.</li>
            </ul>

            <h3>6. Had Liabiliti</h3>
            <ul>
                <li>Kami berusaha memberikan rawatan perubatan yang terbaik, namun hasil rawatan tidak dapat dijamin.</li>
                <li>Kami tidak bertanggungjawab ke atas komplikasi yang timbul akibat ketidakpatuhan pesakit terhadap arahan rawatan.</li>
            </ul>

            <h3>7. Sijil Perubatan (MC)</h3>
            <ul>
                <li>Sijil perubatan dikeluarkan berdasarkan penilaian klinikal doktor.</li>
                <li>MC hanya dikeluarkan untuk keadaan kesihatan yang sah.</li>
            </ul>

            <h3>8. Hubungi Kami</h3>
            <p><strong>Klinik Anda 24 Jam Jitra</strong><br>
            No 75 & 75 Atas, Jalan Tanah Merah,<br>
            Taman Sri Halban, 06000 Jitra, Kedah<br>
            Telefon: 04-714 0771<br>
            E-mel: klinikandajitra@gmail.com</p>
        `
    },
    settings: {
        title: 'Tetapan Privasi',
        content: `
            <p class="legal-date">Urus pilihan privasi anda</p>

            <h3>Pilihan Privasi Anda</h3>
            <p>Di Klinik Anda 24 Jam Jitra, kami menghormati hak privasi anda. Bahagian ini membolehkan anda mengurus bagaimana maklumat anda digunakan.</p>

            <h3>Tetapan Kuki</h3>
            <div class="privacy-toggle-group">
                <div class="privacy-toggle-item">
                    <div class="privacy-toggle-info">
                        <strong>Kuki Penting</strong>
                        <span>Diperlukan untuk fungsi asas laman web. Tidak boleh dimatikan.</span>
                    </div>
                    <label class="toggle-switch disabled">
                        <input type="checkbox" checked disabled>
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                <div class="privacy-toggle-item">
                    <div class="privacy-toggle-info">
                        <strong>Kuki Analitik</strong>
                        <span>Membantu kami memahami bagaimana pelawat menggunakan laman web.</span>
                    </div>
                    <label class="toggle-switch">
                        <input type="checkbox" id="modalAnalyticsCookies">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                <div class="privacy-toggle-item">
                    <div class="privacy-toggle-info">
                        <strong>Kuki Pemasaran</strong>
                        <span>Digunakan untuk memaparkan iklan yang relevan dengan minat anda.</span>
                    </div>
                    <label class="toggle-switch">
                        <input type="checkbox" id="modalMarketingCookies">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
            </div>

            <h3>Tetapan Komunikasi</h3>
            <div class="privacy-toggle-group">
                <div class="privacy-toggle-item">
                    <div class="privacy-toggle-info">
                        <strong>Peringatan Temujanji</strong>
                        <span>Terima peringatan SMS/WhatsApp mengenai temujanji anda.</span>
                    </div>
                    <label class="toggle-switch">
                        <input type="checkbox" id="modalAppointmentReminders" checked>
                        <span class="toggle-slider"></span>
                    </label>
                </div>
                <div class="privacy-toggle-item">
                    <div class="privacy-toggle-info">
                        <strong>Promosi dan Tawaran</strong>
                        <span>Terima maklumat tentang promosi kesihatan dan tawaran istimewa.</span>
                    </div>
                    <label class="toggle-switch">
                        <input type="checkbox" id="modalPromotions">
                        <span class="toggle-slider"></span>
                    </label>
                </div>
            </div>

            <div class="privacy-save-section">
                <button class="btn-save-privacy" onclick="saveModalPrivacySettings()">Simpan Tetapan</button>
            </div>

            <h3>Hak Anda</h3>
            <p>Anda mempunyai hak untuk mengakses, membetulkan atau memadamkan data peribadi anda. Untuk sebarang permintaan, sila hubungi kami di <strong>klinikandajitra@gmail.com</strong></p>
        `
    }
};

function openLegalModal(type) {
    const modal = document.getElementById('legalModal');
    const title = document.getElementById('legalModalTitle');
    const body = document.getElementById('legalModalBody');

    if (legalContent[type]) {
        title.textContent = legalContent[type].title;
        body.innerHTML = legalContent[type].content;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Load saved settings for privacy settings modal
        if (type === 'settings') {
            loadModalPrivacySettings();
        }
    }
}

function closeLegalModal() {
    const modal = document.getElementById('legalModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function loadModalPrivacySettings() {
    const analyticsCookies = localStorage.getItem('analyticsCookies');
    const marketingCookies = localStorage.getItem('marketingCookies');
    const appointmentReminders = localStorage.getItem('appointmentReminders');
    const promotions = localStorage.getItem('promotions');

    if (document.getElementById('modalAnalyticsCookies')) {
        document.getElementById('modalAnalyticsCookies').checked = analyticsCookies === 'true';
    }
    if (document.getElementById('modalMarketingCookies')) {
        document.getElementById('modalMarketingCookies').checked = marketingCookies === 'true';
    }
    if (document.getElementById('modalAppointmentReminders')) {
        document.getElementById('modalAppointmentReminders').checked = appointmentReminders !== 'false';
    }
    if (document.getElementById('modalPromotions')) {
        document.getElementById('modalPromotions').checked = promotions === 'true';
    }
}

function saveModalPrivacySettings() {
    localStorage.setItem('analyticsCookies', document.getElementById('modalAnalyticsCookies').checked);
    localStorage.setItem('marketingCookies', document.getElementById('modalMarketingCookies').checked);
    localStorage.setItem('appointmentReminders', document.getElementById('modalAppointmentReminders').checked);
    localStorage.setItem('promotions', document.getElementById('modalPromotions').checked);

    alert('Tetapan privasi anda telah disimpan!');
    closeLegalModal();
}

// Close modal on overlay click
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('legal-modal-overlay')) {
        closeLegalModal();
    }
});

// Close modal on escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeLegalModal();
    }
});

// Poster Slider
(function() {
    const slides = document.querySelectorAll('.poster-slide');
    const dots = document.querySelectorAll('.poster-dot');
    if (slides.length === 0) return;

    let currentPoster = 0;
    let posterInterval;
    const posterDelay = 6000;

    var isAnimating = false;

    function showPoster(index, direction) {
        if (index === currentPoster || isAnimating) return;
        isAnimating = true;

        var oldSlide = slides[currentPoster];
        var newSlide = slides[index];

        if (!direction) {
            direction = index > currentPoster ? 'left' : 'right';
            if (currentPoster === slides.length - 1 && index === 0) direction = 'left';
            if (currentPoster === 0 && index === slides.length - 1) direction = 'right';
        }

        // Old slide jadi absolute supaya takde double height
        oldSlide.style.position = 'absolute';

        // New slide ready
        newSlide.classList.add('active');
        newSlide.style.opacity = '0';
        newSlide.offsetHeight;

        // Crossfade
        oldSlide.style.transition = 'opacity 0.5s ease-out';
        newSlide.style.transition = 'opacity 0.5s ease-out';
        newSlide.style.opacity = '1';
        oldSlide.style.opacity = '0';

        setTimeout(function() {
            oldSlide.classList.remove('active');
            oldSlide.style.transition = '';
            oldSlide.style.opacity = '';
            oldSlide.style.position = '';
            newSlide.style.transition = '';
            newSlide.style.opacity = '';
            isAnimating = false;
        }, 500);

        dots[currentPoster].classList.remove('active');
        dots[index].classList.add('active');
        currentPoster = index;
    }

    function nextPoster() {
        showPoster((currentPoster + 1) % slides.length, 'left');
    }

    function startPosterAutoplay() {
        posterInterval = setInterval(nextPoster, posterDelay);
    }

    dots.forEach(function(dot) {
        dot.addEventListener('click', function() {
            clearInterval(posterInterval);
            showPoster(parseInt(this.dataset.index));
            startPosterAutoplay();
        });
    });

    // Prev/Next buttons
    var prevBtn = document.getElementById('poster-prev');
    var nextBtn = document.getElementById('poster-next');
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            clearInterval(posterInterval);
            showPoster((currentPoster - 1 + slides.length) % slides.length, 'right');
            startPosterAutoplay();
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            clearInterval(posterInterval);
            nextPoster();
            startPosterAutoplay();
        });
    }

    // Swipe support
    var posterSlider = document.querySelector('.poster-slider');
    if (posterSlider) {
        var touchStartX = 0;
        posterSlider.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
        });
        posterSlider.addEventListener('touchend', function(e) {
            var diff = touchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 50) {
                clearInterval(posterInterval);
                if (diff > 0) {
                    showPoster((currentPoster + 1) % slides.length, 'left');
                } else {
                    showPoster((currentPoster - 1 + slides.length) % slides.length, 'right');
                }
                startPosterAutoplay();
            }
        });
    }

    startPosterAutoplay();
})();
