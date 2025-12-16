document.addEventListener('DOMContentLoaded', () => {
    const envelope = document.querySelector('.envelope-wrapper');
    const snowman = document.querySelector('.snowman-spy');
    const musicBtn = document.getElementById('music-btn');
    const bgMusic = document.getElementById('bg-music');
    let isPlaying = false;
    
    // Santa Baby Audio
    const santaBabyAudio = new Audio('santa_baby.mp3.mp3');
    // Bells Audio
    const bellsAudio = new Audio('bells.mp3.mp3');

    // Toggle open class on envelope click
    envelope.addEventListener('click', () => {
        envelope.classList.toggle('open');

        // Play Santa Baby when opened
        if (envelope.classList.contains('open')) {
            // Stop background music if playing
            if (isPlaying) {
                bgMusic.pause();
                musicBtn.classList.remove('playing');
                musicBtn.textContent = '🎵';
                isPlaying = false;
            }
            // Stop bells if playing
            bellsAudio.pause();
            bellsAudio.currentTime = 0;
            
            santaBabyAudio.play().catch(e => console.log("Audio play failed:", e));
        } else {
            santaBabyAudio.pause();
            santaBabyAudio.currentTime = 0;
        }
        
        // Make snowman excited when envelope opens
        if (envelope.classList.contains('open')) {
            // Mobile: Pop out snowman
            if (window.innerWidth <= 480) {
                snowman.classList.add('popped-out');
            }
            
            snowman.style.animation = 'none';
            setTimeout(() => {
                snowman.style.animation = 'excitedBounce 0.5s ease-in-out 3';
            }, 10);
        } else {
            // Mobile: Hide snowman back
            if (window.innerWidth <= 480) {
                snowman.classList.remove('popped-out');
            }
            
            snowman.style.animation = 'peekAnimation 3s ease-in-out infinite';
        }
    });

    // Snow Effect
    const canvas = document.getElementById('snow-canvas');
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    const maxParticles = 200;

    class Snowflake {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * -height;
            this.radius = Math.random() * 3 + 1;
            this.speed = Math.random() * 1.5 + 0.5;
            this.wind = Math.random() * 0.5 - 0.25;
            this.opacity = Math.random() * 0.5 + 0.5;
        }

        draw() {
            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        update() {
            this.y += this.speed;
            this.x += this.wind + Math.sin(this.y / 30) * 0.5;

            if (this.y > height + 10) {
                this.reset();
                this.y = -10;
            }

            if (this.x > width + 10) {
                this.x = -10;
            } else if (this.x < -10) {
                this.x = width + 10;
            }
        }
    }

    function init() {
        for (let i = 0; i < maxParticles; i++) {
            const snowflake = new Snowflake();
            snowflake.y = Math.random() * height;
            particles.push(snowflake);
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    });

    init();
    animate();

    // Add excited bounce keyframes dynamically
    const style = document.createElement('style');
    style.textContent = `
        @keyframes excitedBounce {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            25% { transform: translateY(-20px) rotate(-10deg); }
            50% { transform: translateY(0) rotate(10deg); }
            75% { transform: translateY(-15px) rotate(-5deg); }
        }
    `;
    document.head.appendChild(style);

    // Add sparkle effect on envelope hover
    envelope.addEventListener('mouseenter', () => {
        createSparkle(envelope);
    });

    function createSparkle(element) {
        const rect = element.getBoundingClientRect();
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.innerHTML = '✨';
                sparkle.style.cssText = `
                    position: fixed;
                    left: ${rect.left + Math.random() * rect.width}px;
                    top: ${rect.top + Math.random() * rect.height}px;
                    pointer-events: none;
                    font-size: 16px;
                    animation: sparkleAnim 1s ease-out forwards;
                    z-index: 100;
                `;
                document.body.appendChild(sparkle);
                
                setTimeout(() => sparkle.remove(), 1000);
            }, i * 100);
        }
    }

    // Add sparkle animation
    const sparkleStyle = document.createElement('style');
    sparkleStyle.textContent = `
        @keyframes sparkleAnim {
            0% { opacity: 1; transform: scale(1) translateY(0); }
            100% { opacity: 0; transform: scale(0) translateY(-30px); }
        }
    `;
    document.head.appendChild(sparkleStyle);

    /* ==================== */
    /* NEW FEATURES LOGIC   */
    /* ==================== */

    // Music Control
    // Error handling for audio

    // Error handling for audio
    bgMusic.addEventListener('error', (e) => {
        console.error("Audio error:", e);
        // alert("Could not load the music file. Please check your internet connection.");
        musicBtn.style.display = 'none'; // Hide button if music fails
    }, true);

    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            bgMusic.pause();
            musicBtn.classList.remove('playing');
            musicBtn.textContent = '🎵';
        } else {
            bgMusic.play().then(() => {
                musicBtn.classList.add('playing');
                musicBtn.textContent = '⏸️';
            }).catch(e => {
                console.log("Audio play failed (likely due to autoplay policy): ", e);
                alert("Please interact with the page first to play music!");
            });
        }
        isPlaying = !isPlaying;
    });

    // Edit Modal Logic
    const editBtn = document.getElementById('edit-btn');
    const modal = document.getElementById('edit-modal');
    const saveBtn = document.getElementById('save-msg');
    const cancelBtn = document.getElementById('cancel-msg');
    const recipientInput = document.getElementById('recipient-name');
    const messageInput = document.getElementById('custom-message');
    
    const cardTitle = document.querySelector('.card h1');
    const cardMsg = document.querySelector('.card p');

    // Helper functions for URL parameter persistence
    function getUrlParams() {
        const params = new URLSearchParams(window.location.search);
        return {
            name: params.get('name'),
            msg: params.get('msg')
        };
    }

    function updateUrlWithMessage(name, msg) {
        const url = new URL(window.location.href);
        if (name) {
            url.searchParams.set('name', name);
        } else {
            url.searchParams.delete('name');
        }
        if (msg) {
            url.searchParams.set('msg', msg);
        } else {
            url.searchParams.delete('msg');
        }
        // Update URL without reloading the page
        window.history.replaceState({}, '', url.toString());
    }

    // Load saved data on startup - URL params take priority, then localStorage
    const urlParams = getUrlParams();
    
    // BUGFIX: If there are NO URL params, we should assume the user wants the DEFAULT card (new content from HTML).
    // Existing localStorage might be from an old session.
    // If the user actively wants to save a message, they will use the Edit button which sets localStorage.
    // However, for the initial load, if the goal is to show the *new* static default (Sydney), we should prefer that over old localStorage if urlParams are empty.
    
    // But wait, if we clear localStorage on load without params, a user refreshing their OWN personalized card (without params in URL, just saved locally) would lose it? 
    // Yes. But typically the usage is "Click link -> see message". 
    // If they edit it, they get a new link. 
    
    // Let's make it so: If the HTML content has been updated (we can't easily detect that from JS without versioning), we prefer HTML?
    // Simpler: If no URL params, ignore localStorage for the initial render? 
    // No, that breaks the "Edit -> Refresh -> Still there" workflow for a local user.
    
    // Compromise: We will clear the specific values "mememe" and "asdasd" if found? No that's hacky.
    
    // Correct approach for this specific request:
    // The user wants "Sydney" to be the default. 
    // I will comment out the localStorage fallback for the *initial* load variables.
    // This means the page will always start with the HTML default UNLESS `?name` is in the URL.
    // If they edit it, it updates the DOM and URL. Saving to localStorage is secondary backing.
    
    let savedName = urlParams.name; // Removed || localStorage.getItem('recipientName');
    let savedMessage = urlParams.msg; // Removed || localStorage.getItem('customMessage');

    // If URL has params, also save to localStorage for consistency
    if (urlParams.name) {
        localStorage.setItem('recipientName', urlParams.name);
    }
    if (urlParams.msg) {
        localStorage.setItem('customMessage', urlParams.msg);
    }

    if (savedName) {
        cardTitle.textContent = `Merry Christmas, ${savedName}!`;
    }
    if (savedMessage) {
        cardMsg.textContent = `${savedMessage} 🎅`;
    }

    // Update URL on initial load if we have saved data
    if (savedName || savedMessage) {
        updateUrlWithMessage(savedName, savedMessage);
    }

    // Open Modal
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent envelope from opening/closing
        modal.classList.add('active');
        
        // Pre-fill with current saved data
        const currentParams = getUrlParams();
        recipientInput.value = currentParams.name || localStorage.getItem('recipientName') || '';
        messageInput.value = currentParams.msg || localStorage.getItem('customMessage') || '';
    });

    // Close Modal
    function closeModal() {
        modal.classList.remove('active');
    }

    cancelBtn.addEventListener('click', closeModal);

    // Close on click outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Save Changes
    saveBtn.addEventListener('click', () => {
        const name = recipientInput.value.trim();
        const msg = messageInput.value.trim();

        if (name) {
            cardTitle.textContent = `Merry Christmas, ${name}!`;
            localStorage.setItem('recipientName', name);
        } else {
            cardTitle.textContent = `Merry Christmas!`;
            localStorage.removeItem('recipientName');
        }
        
        if (msg) {
            cardMsg.textContent = `${msg} 🎅`;
            localStorage.setItem('customMessage', msg);
        } else {
            cardMsg.textContent = `Wishing you warmth, joy, and love this holiday season! 🎅`;
            localStorage.removeItem('customMessage');
        }

        // Update URL with the new message - this makes it shareable!
        updateUrlWithMessage(name || null, msg || null);

        closeModal();
        
        // Trigger sparkle effect on save
        createSparkle(cardTitle);
    });

    /* ==================== */
    /* NEW INTERACTIVITY    */
    /* ==================== */

    // 1. Confetti & Unfolding Effect
    envelope.addEventListener('click', () => {
        // Confetti when opening
        if (envelope.classList.contains('open')) {
            // Check if confetti library is loaded
            if (typeof confetti === 'function') {
                const duration = 2000;
                const end = Date.now() + duration;

                (function frame() {
                    confetti({
                        particleCount: 5,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0 },
                        colors: ['#d32f2f', '#2e7d32', '#fbc02d']
                    });
                    confetti({
                        particleCount: 5,
                        angle: 120,
                        spread: 55,
                        origin: { x: 1 },
                        colors: ['#d32f2f', '#2e7d32', '#fbc02d']
                    });

                    if (Date.now() < end) {
                        requestAnimationFrame(frame);
                    }
                }());
            }
        }
    });

    // 2. Parallax Effect
    document.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth - e.pageX * 2) / 100;
        const y = (window.innerHeight - e.pageY * 2) / 100;

        // Move stars slower (background)
        document.querySelectorAll('.floating-star').forEach(star => {
            const speed = 2; 
            star.style.transform = `translateX(${x * speed}px) translateY(${y * speed}px)`;
        });

        // Move moon slower
        const moon = document.querySelector('.moon');
        if (moon) {
            moon.style.transform = `translateX(${x}px) translateY(${y}px)`;
        }

        // Snow canvas moves faster (foreground)
        // Note: Canvas redraws every frame, so transform is easiest
        canvas.style.transform = `translateX(${x * 4}px) translateY(${y * 4}px)`;
    });

    // 3. Snowman Easter Egg (Wiggle on desktop, Pop out on mobile)
    snowman.addEventListener('click', () => {
        // Check if mobile (under 480px)
        if (window.innerWidth <= 480) {
            // Toggle pop-out effect on mobile
            snowman.classList.toggle('popped-out');
        } else {
            // Desktop wiggle effect
            snowman.classList.add('wiggling');
            setTimeout(() => {
                snowman.classList.remove('wiggling');
            }, 1000);
        }
    });

    // 4. Santa Flyby Trigger (Moon Click)
    const moon = document.querySelector('.moon');
    const santaContainer = document.querySelector('.santa-container');
    
    if (moon && santaContainer) {
        moon.addEventListener('click', () => {
            // Audio Logic: Stop Santa Baby, Play Bells
            santaBabyAudio.pause();
            santaBabyAudio.currentTime = 0;
            
            // Also pause bg music? User didn't specify, but safer to avoid cacophony
            if (isPlaying) {
                 bgMusic.pause();
                 musicBtn.classList.remove('playing');
                 musicBtn.textContent = '🎵';
                 isPlaying = false;
            }

            bellsAudio.currentTime = 0;
            bellsAudio.play().catch(e => console.log("Bells audio failed:", e));

            // Reset animation
            santaContainer.style.animation = 'none';
            santaContainer.offsetHeight; /* trigger reflow */
            santaContainer.style.animation = 'santaFly 20s linear'; 

            // Stop bells when animation ends
            const stopBells = () => {
                bellsAudio.pause();
                bellsAudio.currentTime = 0;
                santaContainer.removeEventListener('animationend', stopBells);
            };
            santaContainer.addEventListener('animationend', stopBells);
        });
    }

    // GCash Modal Logic
    const santa = document.querySelector('.santa'); // The clickable santa div
    const gcashModal = document.getElementById('gcash-modal');
    const closeGcash = document.getElementById('close-gcash');

    if (santa && gcashModal && closeGcash) {
        santa.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent bubbling issues
            gcashModal.classList.add('active');
            // Optional: Pause auto-move? No, user implied he flies by. 
            // But clicking him while moving is hard. 
            // If we click him, maybe pause animation?
            // "click santa then if user click it gcash will show up"
            // Let's pause animation to make it readable.
            santaContainer.style.animationPlayState = 'paused';
        });

        closeGcash.addEventListener('click', () => {
            gcashModal.classList.remove('active');
            // Resume animation
            santaContainer.style.animationPlayState = 'running';
        });
        
        gcashModal.addEventListener('click', (e) => {
             if(e.target === gcashModal) {
                 gcashModal.classList.remove('active');
                 santaContainer.style.animationPlayState = 'running';
             }
        });
    }

    // Interactive Reindeer (Ground)
    const chasingReindeer = document.querySelector('.chasing-reindeer');
    if (chasingReindeer) {
        chasingReindeer.addEventListener('mouseenter', () => {
            chasingReindeer.classList.add('hopping');
        });
        chasingReindeer.addEventListener('animationend', () => {
            chasingReindeer.classList.remove('hopping');
        });
    }

});
