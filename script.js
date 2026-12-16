const app = window.AuraAsh;
const productGrid = document.querySelector("#product-grid");
const resultsLabel = document.querySelector("#results-label");

if (productGrid) {
    app.renderProductCards(productGrid, app.products.filter((product) => product.featured));
    if (resultsLabel) {
        resultsLabel.textContent = `${app.products.filter((product) => product.featured).length} featured products · Static demo catalog`;
    }
}

document.querySelectorAll(".collection-card > img").forEach((image) => {
    image.addEventListener("error", () => image.closest(".collection-card").classList.add("asset-missing"), { once: true });
});

const heroVideo = document.querySelector("#hero-video");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (heroVideo) {
    if (!prefersReducedMotion.matches) {
        heroVideo.play().catch((error) => {
            if (error.name !== "NotAllowedError") {
                console.error("The homepage video could not play.", error);
            }
        });
    }

    prefersReducedMotion.addEventListener("change", (event) => {
        if (event.matches) {
            heroVideo.pause();
        } else {
            heroVideo.play().catch((error) => {
                if (error.name !== "NotAllowedError") {
                    console.error("The homepage video could not play.", error);
                }
            });
        }
    });
}
