async function loadComponent(id, file) {
    const response = await fetch(file);
    const html = await response.text();
    document.getElementById(id).innerHTML = html;
}
function initNavbarScrollProgress() { const thumb = document.querySelector( "#nav .custom-horizontal-thumb" );

if (!thumb) return;

let ticking = false;

function updateProgress() { const doc = document.documentElement; const maxScroll = doc.scrollHeight - window.innerHeight;

const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

thumb.style.width = (progress * 100) + "%"; ticking = false; }

function onScroll() { if (ticking) return;

ticking = true; requestAnimationFrame(updateProgress); }

window.addEventListener("scroll", onScroll, { passive: true });

window.addEventListener("resize", onScroll);

// Recalculate if images or other content change page height. window.addEventListener("load", onScroll);

if ("ResizeObserver" in window) { const observer = new ResizeObserver(onScroll); observer.observe(document.body); }

updateProgress(); }



document.addEventListener("DOMContentLoaded", async () => {

    await loadComponent("header-placeholder", "header.html");
initNavbarScrollProgress();
    // Active navigation link
const currentPage = window.location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".nav-links a").forEach(link => {
    const href = link.getAttribute("href");

    if (href === currentPage) {
        link.classList.add("active");
    }
});

    await loadComponent("footer-placeholder", "footer.html");


    // Navbar shadow
    window.addEventListener("scroll", () => {
        const nav = document.getElementById("nav");

        if (nav) {
            nav.style.boxShadow =
                window.scrollY > 6
                    ? "0 2px 20px rgba(0,0,0,.35)"
                    : "none";
        }
    });

    // Mobile menu
    document.addEventListener("click", function (e) {

        if (e.target.closest("#hbg")) {

            const menu = document.getElementById("navLinks");

            if (menu) {
                menu.classList.toggle("mobile-open");
            }
        }
    });


      // Mobile Dropdown Toggle - NEW CODE ADDED
        document.addEventListener("click", function (e) {

            // Mobile only
            if (window.innerWidth > 1024) return;

            const btn = e.target.closest(".dropdown > a");
            if (!btn) return;

            e.preventDefault();
            e.stopPropagation();

            const dropdown = btn.parentElement;
            const menu = dropdown.querySelector(".dropdown-menu");
            const arrow = btn.querySelector(".arr");

            // Close other dropdowns without forcing inline display styles.
            document.querySelectorAll(".dropdown.mobile-open").forEach(item => {
                if (item !== dropdown) {
                    item.classList.remove("mobile-open");
                    const a = item.querySelector(".arr");
                    if (a) a.classList.remove("rotate");
                }
            });

            dropdown.classList.toggle("mobile-open");
            if (arrow) arrow.classList.toggle("rotate", dropdown.classList.contains("mobile-open"));
        });

});


let currentIndex = 0;

function getVisibleSlides() {
    if (window.innerWidth <= 767) {
        return 1;
    } else if (window.innerWidth <= 991) {
        return 2;
    } else if (window.innerWidth <= 1200) {
        return 4;
    }
    return 5;
}

function slideGallery(direction) {

    const track = document.getElementById("galleryTrack");
    const slides = document.querySelectorAll(".gallery-slide");

    // Exit if gallery doesn't exist on this page
    if (!track || slides.length === 0) {
        return;
    }

    const visibleSlides = getVisibleSlides();
    const maxIndex = Math.max(0, slides.length - visibleSlides);

    currentIndex += direction;

    if (currentIndex < 0) currentIndex = 0;
    if (currentIndex > maxIndex) currentIndex = maxIndex;

    const slideWidth = slides[0].offsetWidth + 20;
    track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
}

window.addEventListener("resize", function () {
    slideGallery(0);
});

// JOURNEY SECTION JS
// document.addEventListener("DOMContentLoaded", function () {

//     const journeySwiper = new Swiper(".journeySwiper", {

//         slidesPerView: 6,
//         spaceBetween: 30,
//         loop: true,
//         speed: 800,

//         autoplay: {
//             delay: 2000,
//             disableOnInteraction: false,
//         },

//         navigation: {
//             nextEl: ".journey-next",
//             prevEl: ".journey-prev",
//         },

//         breakpoints: {
//             0:{slidesPerView:2},
//             576:{slidesPerView:3},
//             768:{slidesPerView:4},
//             992:{slidesPerView:5},
//             1200:{slidesPerView:6}
//         }

//     });

// });


document.addEventListener("DOMContentLoaded", function () {

    const elements = document.querySelectorAll(
        ".fadeIn, .fadeInUp, .fadeInUp, .fadeInUp, .fadeInDown"
    );

    // Reveal each element once. Re-running the same animation every time the
    // user scrolls past an element makes the page feel unstable and can cause
    // visible flicker on longer sections.
    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add("animate");
                currentObserver.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -8% 0px"
        }
    );

    elements.forEach((element) => {
        observer.observe(element);
    });

});


document.addEventListener("DOMContentLoaded", function () {

    const counters = document.querySelectorAll(".counter");
    const statsSection = document.querySelector(".stats-sec");

    let started = false;

    function animateCounter(counter) {
        const target = Number(counter.dataset.target);
        const duration = 2000; // animation duration in milliseconds
        const startTime = performance.now();

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Smooth ease-out effect
            const easeOut = 1 - Math.pow(1 - progress, 3);

            const currentValue = Math.floor(target * easeOut);

            counter.textContent = currentValue.toLocaleString() + "+";

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target.toLocaleString() + "+";
            }
        }

        requestAnimationFrame(updateCounter);
    }

    // Start animation when stats section comes into viewport
    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {

                if (entry.isIntersecting && !started) {
                    started = true;

                    counters.forEach(function (counter) {
                        animateCounter(counter);
                    });

                    observer.unobserve(statsSection);
                }

            });
        },
        {
            threshold: 0.3
        }
    );

    if (statsSection) {
        observer.observe(statsSection);
    }

});


