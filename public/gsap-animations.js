// PROFESSIONAL GSAP ANIMATION SYSTEM
// Ultra-smooth, industry-grade animations

class GSAPAnimationController {
    constructor() {
        this.isInitialized = false;
        this.init();
    }

    init() {
        // Wait for GSAP to load
        if (typeof gsap === 'undefined') {
            console.log('⏳ Waiting for GSAP to load...');
            setTimeout(() => this.init(), 100);
            return;
        }

        console.log('✨ GSAP Animation System Initialized');
        this.isInitialized = true;
        this.setupDefaults();
    }

    setupDefaults() {
        // Set GSAP defaults for smooth animations
        gsap.defaults({
            ease: "power3.out",
            duration: 0.6
        });

        // Register ScrollTrigger if available
        if (typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
        }
    }

    // Animate element entrance with stagger
    animateIn(elements, options = {}) {
        const defaults = {
            y: 50,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out"
        };

        return gsap.from(elements, { ...defaults, ...options });
    }

    // Smooth fade in
    fadeIn(elements, options = {}) {
        return gsap.from(elements, {
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
            ...options
        });
    }

    // Scale and fade entrance
    scaleIn(elements, options = {}) {
        return gsap.from(elements, {
            scale: 0.8,
            opacity: 0,
            duration: 0.7,
            ease: "back.out(1.7)",
            ...options
        });
    }

    // Slide from direction
    slideIn(elements, direction = 'left', options = {}) {
        const directions = {
            left: { x: -100 },
            right: { x: 100 },
            top: { y: -100 },
            bottom: { y: 100 }
        };

        return gsap.from(elements, {
            ...directions[direction],
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            ...options
        });
    }

    // Bounce effect
    bounce(element) {
        return gsap.to(element, {
            y: -20,
            duration: 0.4,
            ease: "power2.out",
            yoyo: true,
            repeat: 1
        });
    }

    // Pulse effect
    pulse(element, options = {}) {
        return gsap.to(element, {
            scale: 1.1,
            duration: 0.3,
            ease: "power2.inOut",
            yoyo: true,
            repeat: 1,
            ...options
        });
    }

    // Shake effect
    shake(element) {
        return gsap.to(element, {
            x: -10,
            duration: 0.1,
            repeat: 5,
            yoyo: true,
            ease: "power1.inOut"
        });
    }

    // Glow effect
    glow(element, color = '#00f2ff') {
        return gsap.to(element, {
            boxShadow: `0 0 30px ${color}`,
            duration: 0.3,
            ease: "power2.out"
        });
    }

    // Remove glow
    removeGlow(element) {
        return gsap.to(element, {
            boxShadow: '0 0 0px transparent',
            duration: 0.3,
            ease: "power2.out"
        });
    }

    // Rotate and scale
    rotateScale(element, options = {}) {
        return gsap.to(element, {
            rotation: 360,
            scale: 1.2,
            duration: 0.6,
            ease: "back.out(1.7)",
            ...options
        });
    }

    // Flip card effect
    flipCard(element) {
        return gsap.to(element, {
            rotationY: 180,
            duration: 0.6,
            ease: "power2.inOut"
        });
    }

    // Morph effect
    morph(element, properties) {
        return gsap.to(element, {
            ...properties,
            duration: 0.5,
            ease: "power2.inOut"
        });
    }

    // Stagger animation for multiple elements
    staggerAnimation(elements, animation, staggerTime = 0.1) {
        return gsap.from(elements, {
            ...animation,
            stagger: staggerTime
        });
    }

    // Timeline for complex animations
    createTimeline(options = {}) {
        return gsap.timeline(options);
    }

    // Parallax effect
    parallax(element, speed = 0.5) {
        gsap.to(element, {
            y: () => window.scrollY * speed,
            ease: "none"
        });
    }

    // Magnetic button effect
    magneticEffect(button, strength = 0.3) {
        button.addEventListener('mousemove', (e) => {
            const rect = button.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(button, {
                x: x * strength,
                y: y * strength,
                duration: 0.3,
                ease: "power2.out"
            });
        });

        button.addEventListener('mouseleave', () => {
            gsap.to(button, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: "elastic.out(1, 0.3)"
            });
        });
    }

    // Text reveal animation
    revealText(element) {
        const text = element.textContent;
        element.innerHTML = text.split('').map(char => 
            `<span style="display:inline-block">${char === ' ' ? '&nbsp;' : char}</span>`
        ).join('');

        return gsap.from(element.children, {
            opacity: 0,
            y: 20,
            rotationX: -90,
            stagger: 0.02,
            duration: 0.5,
            ease: "back.out(1.7)"
        });
    }

    // Counter animation
    animateCounter(element, target, duration = 2) {
        const obj = { value: 0 };
        return gsap.to(obj, {
            value: target,
            duration: duration,
            ease: "power1.out",
            onUpdate: () => {
                element.textContent = Math.round(obj.value);
            }
        });
    }

    // Loading bar animation
    loadingBar(element, duration = 2) {
        return gsap.to(element, {
            width: '100%',
            duration: duration,
            ease: "power2.inOut"
        });
    }

    // Page transition
    pageTransition(onComplete) {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
            z-index: 9999;
            transform: scaleY(0);
            transform-origin: bottom;
        `;
        document.body.appendChild(overlay);

        const tl = gsap.timeline({
            onComplete: () => {
                if (onComplete) onComplete();
                gsap.to(overlay, {
                    scaleY: 0,
                    transformOrigin: 'top',
                    duration: 0.5,
                    ease: "power3.in",
                    onComplete: () => overlay.remove()
                });
            }
        });

        tl.to(overlay, {
            scaleY: 1,
            duration: 0.5,
            ease: "power3.out"
        });

        return tl;
    }

    // Ripple effect
    rippleEffect(element, event) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.5);
            left: ${x}px;
            top: ${y}px;
            pointer-events: none;
        `;

        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);

        gsap.to(ripple, {
            scale: 2,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
            onComplete: () => ripple.remove()
        });
    }

    // Floating animation
    float(element, options = {}) {
        const defaults = {
            y: -20,
            duration: 2,
            ease: "power1.inOut",
            repeat: -1,
            yoyo: true
        };

        return gsap.to(element, { ...defaults, ...options });
    }

    // Glitch effect
    glitch(element) {
        const tl = gsap.timeline({ repeat: 2 });
        
        tl.to(element, {
            x: -5,
            duration: 0.05,
            ease: "power1.inOut"
        })
        .to(element, {
            x: 5,
            duration: 0.05,
            ease: "power1.inOut"
        })
        .to(element, {
            x: 0,
            duration: 0.05,
            ease: "power1.inOut"
        });

        return tl;
    }
}

// Global instance
window.gsapAnimations = new GSAPAnimationController();

console.log('🎨 Professional GSAP Animation System Ready!');
