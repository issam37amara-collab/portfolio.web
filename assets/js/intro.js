/*=============== GSAP LOGO INTRO ===============*/
// Wrapped in an IIFE so nothing leaks into the global scope used by main.js
(function () {
  'use strict'

  var overlay = document.getElementById('intro')
  if (!overlay) return

  var logo = overlay.querySelector('.intro__logo')

  // Remove the overlay completely so it can never block the page
  function finish() {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay)
    overlay = null
  }

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Reduced motion, GSAP not loaded, or logo missing: show the website immediately
  if (prefersReducedMotion || typeof window.gsap === 'undefined' || !logo) {
    finish()
    return
  }

  // Keep the page behind the overlay from scrolling while the intro plays
  function blockScroll(e) { e.preventDefault() }
  overlay.addEventListener('wheel', blockScroll, { passive: false })
  overlay.addEventListener('touchmove', blockScroll, { passive: false })

  function play() {
    var tl = gsap.timeline({ onComplete: finish })

    // 1. Entrance: fade in + scale up + gentle rise
    tl.fromTo(logo,
      { opacity: 0, scale: 0.85, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: 'power3.out' })

    // 2. Hold briefly, then exit: scale up slightly + fade out
    tl.to(logo,
      { opacity: 0, scale: 1.12, duration: 0.7, ease: 'power2.in' },
      '+=0.8')

    // 3. Fade the overlay away while the logo finishes leaving.
    //    Pointer events are released as soon as the overlay starts fading.
    tl.set(overlay, { pointerEvents: 'none' }, '-=0.35')
    tl.to(overlay, { opacity: 0, duration: 0.7, ease: 'power1.inOut' }, '<')
  }

  // Start once the logo is decoded so it never pops in half-loaded
  if (logo.complete && logo.naturalWidth === 0) { finish(); return }

  var decoded = logo.decode ? logo.decode() : Promise.resolve()
  var timeout = new Promise(function (resolve) { setTimeout(resolve, 1500) })

  Promise.race([decoded, timeout]).then(function () {
    if (logo.complete && logo.naturalWidth === 0) { finish(); return }
    play()
  }, function () {
    // Image failed to load: don't leave a black screen
    finish()
  })
})()
