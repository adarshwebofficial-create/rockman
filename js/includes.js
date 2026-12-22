async function loadComponent(e, t) { const n = await fetch(t), o = await n.text(); document.getElementById(e).innerHTML = o } function initNavbarScrollProgress() { const e = document.querySelector("#nav .custom-horizontal-thumb"); if (!e) return; let t = !1; function n() { const n = document.documentElement.scrollHeight - window.innerHeight, o = n > 0 ? Math.min(1, Math.max(0, window.scrollY / n)) : 0; e.style.width = 100 * o + "%", t = !1 } function o() { t || (t = !0, requestAnimationFrame(n)) } if (window.addEventListener("scroll", o, { passive: !0 }), window.addEventListener("resize", o), "ResizeObserver" in window) { new ResizeObserver(o).observe(document.body) } n() } document.addEventListener("DOMContentLoaded", async () => { await loadComponent("header-placeholder", "header.html"), initNavbarScrollProgress(); const e = window.location.pathname.split("/").pop() || "index.html"; document.querySelectorAll(".nav-links a").forEach(t => { t.getAttribute("href") === e && t.classList.add("active") }), await loadComponent("footer-placeholder", "footer.html"), window.addEventListener("scroll", () => { const e = document.getElementById("nav"); e && (e.style.boxShadow = window.scrollY > 6 ? "0 2px 20px rgba(0,0,0,.35)" : "none") }), document.addEventListener("click", function (e) { const t = e.target.closest("#hbg"); if (t) { const e = document.getElementById("navLinks"); if (e) { const n = e.classList.toggle("mobile-open"); t.classList.toggle("active", n) } } }), document.addEventListener("click", function (e) { if (window.innerWidth > 1024) return; const t = e.target.closest(".dropdown > a"); if (!t) return; e.preventDefault(), e.stopPropagation(); const n = t.parentElement, o = (n.querySelector(".dropdown-menu"), t.querySelector(".arr")); document.querySelectorAll(".dropdown.mobile-open").forEach(e => { if (e !== n) { e.classList.remove("mobile-open"); const t = e.querySelector(".arr"); t && t.classList.remove("rotate") } }), n.classList.toggle("mobile-open"), o && o.classList.toggle("rotate", n.classList.contains("mobile-open")) }) }); let currentIndex = 0; function getVisibleSlides() { return window.innerWidth <= 767 ? 1 : window.innerWidth <= 991 ? 2 : window.innerWidth <= 1200 ? 4 : 5 } function slideGallery(e) { const t = document.getElementById("galleryTrack"), n = document.querySelectorAll(".gallery-slide"); if (!t || 0 === n.length) return; const o = getVisibleSlides(), r = Math.max(0, n.length - o); currentIndex += e, currentIndex < 0 && (currentIndex = 0), currentIndex > r && (currentIndex = r); const i = n[0].offsetWidth + 20; t.style.transform = `translateX(-${currentIndex * i}px)` } window.addEventListener("resize", function () { slideGallery(0) }), document.addEventListener("DOMContentLoaded", function () { const e = document.querySelectorAll(".fadeIn, .fadeInUp, .fadeInUp, .fadeInUp, .fadeInDown"), t = new IntersectionObserver((e, t) => { e.forEach(e => { e.isIntersecting && (e.target.classList.add("animate"), t.unobserve(e.target)) }) }, { threshold: .12, rootMargin: "0px 0px -8% 0px" }); e.forEach(e => { t.observe(e) }) }), document.addEventListener("DOMContentLoaded", function () { const e = document.querySelectorAll(".counter"), t = document.querySelector(".stats-sec"); let n = !1; const o = new IntersectionObserver(function (r) { r.forEach(function (r) { r.isIntersecting && !n && (n = !0, e.forEach(function (e) { !function (e) { const t = Number(e.dataset.target), u = e.dataset.suffix || "+", n = performance.now(); requestAnimationFrame(function o(r) { const i = r - n, c = Math.min(i / 2e3, 1), s = 1 - Math.pow(1 - c, 3), a = Math.floor(t * s); e.textContent = a.toLocaleString() + u, c < 1 ? requestAnimationFrame(o) : e.textContent = t.toLocaleString() + u }) }(e) }), o.unobserve(t)) }) }, { threshold: .3 }); t && o.observe(t) });

function syncApplicationOverlayHeights() {
    document.querySelectorAll(".application-grid").forEach(function (grid) {
        var overlays = grid.querySelectorAll(".app-card .overlay");
        if (!overlays.length) return;
        overlays.forEach(function (el) { el.style.minHeight = ""; });
        var cols = getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length;
        if (cols <= 1) return;
        var maxH = 0;
        overlays.forEach(function (el) {
            var h = el.getBoundingClientRect().height;
            if (h > maxH) maxH = h;
        });
        if (maxH > 0) {
            overlays.forEach(function (el) { el.style.minHeight = Math.ceil(maxH) + "px"; });
        }
    });
}
document.addEventListener("DOMContentLoaded", syncApplicationOverlayHeights);
window.addEventListener("load", syncApplicationOverlayHeights);
window.addEventListener("resize", syncApplicationOverlayHeights);
if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncApplicationOverlayHeights);
}
