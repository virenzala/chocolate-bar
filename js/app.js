document.addEventListener('DOMContentLoaded', () => {
    // Theme toggle removed for dark mode only

    // ==========================================
    // HERO SCROLL SEQUENCE ANIMATION
    // ==========================================
    const heroSection = document.querySelector('.hero-section-container');
    const canvas = document.getElementById('hero-canvas');

    if (heroSection && canvas) {
        const context = canvas.getContext('2d');
        const frameCount = 80;
        const images = [];
        const imageSequence = {
            frame: 0
        };

        // Preload images
        const currentFrame = index => (
            `images/sequence/frame_${index.toString().padStart(3, '0')}.jpg`
        );

        for (let i = 0; i < frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            images.push(img);
        }

        // Draw first frame immediately when loaded
        images[0].onload = () => {
            render();
        };

        const render = () => {
            if (images[imageSequence.frame] && images[imageSequence.frame].complete) {
                // Determine aspect ratios
                // Note: We rely on CSS object-fit: cover implementation, 
                // but drawing to full canvas resolution (1920x1080)
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.drawImage(images[imageSequence.frame], 0, 0, canvas.width, canvas.height);
            }
        };

        // Scroll Logic
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const heroHeight = heroSection.offsetHeight;
            const windowHeight = window.innerHeight;

            // Calculate progress through the hero section (minus one screen height since we pin it)
            // The scrollable distance is heroHeight - windowHeight
            // We want to map 0 to (heroHeight - windowHeight) to frames 0 to 79

            const scrollDistance = heroHeight - windowHeight;
            let scrollProgress = scrollTop / scrollDistance;

            // Clamp progress between 0 and 1
            scrollProgress = Math.min(1, Math.max(0, scrollProgress));

            // Map to frame index
            const frameIndex = Math.floor(scrollProgress * (frameCount - 1));

            // Only re-render if frame changed
            if (imageSequence.frame !== frameIndex) {
                imageSequence.frame = frameIndex;
                requestAnimationFrame(render);
            }

            // Fade out text as we scroll?
            // Optional: let's fade out the hero text based on progress to give focus to the chocolate
            const heroContent = document.querySelector('.hero-content');
            if (heroContent) {
                // Fade out in the first 30% of scroll
                heroContent.style.opacity = 1 - Math.min(1, scrollProgress * 3);
            }
        });

        // Initial render
        render();
    }

    // ==========================================
    // INTERSECTION OBSERVER
    // ==========================================
    const observerOptions = {
        root: null, // viewport
        rootMargin: '0px',
        threshold: 0.15 // trigger when 15% visible
    };

    const animateOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once visualized to keep it visible
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Select elements to animate
    const animatedElements = document.querySelectorAll('.fade-in, .fade-in-up, .fade-in-left, .fade-in-right');

    animatedElements.forEach(el => {
        animateOnScroll.observe(el);
    });

    // ==========================================
    // SMOOTH SCROLL (ANCHORS)
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
    // ==========================================
    // DYNAMIC PRODUCTS & NEWSLETTER
    // ==========================================

    // Fetch and render products
    const productGrid = document.getElementById('product-grid');
    if (productGrid) {
        fetch('/api/products')
            .then(response => response.json())
            .then(products => {
                productGrid.innerHTML = ''; // Clear loading message

                products.forEach((product, index) => {
                    const delayClass = index === 0 ? '' : `delay-${index}`;
                    const article = document.createElement('article');
                    article.className = `product-card fade-in-up ${delayClass}`;
                    article.innerHTML = `
                        <img src="${product.image}" alt="${product.name}">
                        <div class="product-info">
                            <h3>${product.name}</h3>
                            <span class="price">$${product.price.toFixed(2)}</span>
                        </div>
                    `;
                    productGrid.appendChild(article);

                    // Observe new elements for animation
                    animateOnScroll.observe(article);
                });
            })
            .catch(err => {
                console.error('Error fetching products:', err);
                productGrid.innerHTML = '<p class="text-center" style="grid-column: 1/-1; color: var(--color-gold);">Unable to load collection at this time.</p>';
            });
    }

    // Handle Newsletter Subscription
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsletterForm.querySelector('input[type="email"]');
            const button = newsletterForm.querySelector('button');
            const email = input.value;

            const originalBtnText = button.textContent;
            button.textContent = 'Subscribing...';
            button.disabled = true;

            fetch('/api/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            })
                .then(response => response.json())
                .then(data => {
                    button.textContent = 'Subscribed!';
                    input.value = '';
                    setTimeout(() => {
                        button.textContent = originalBtnText;
                        button.disabled = false;
                    }, 3000);
                })
                .catch(err => {
                    console.error('Error subscribing:', err);
                    button.textContent = 'Error';
                    setTimeout(() => {
                        button.textContent = originalBtnText;
                        button.disabled = false;
                    }, 3000);
                });
        });
    }
});
