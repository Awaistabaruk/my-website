(() => {
    const products = [
        {
            id: 26,
            name: "Elegant Beige Women's Handbag",
            category: "Bags",
            gender: "women",
            price: 6000,
            discountPrice: 4500,
            stock: 10,
            featured: true,
            description: "A stylish handbag with a top handle and golden chain strap, suited to everyday outings and special occasions.",
            image: "images/handbag-product.jpg"
        },
        {
            id: 28,
            name: "Premium Brown Leather Wallet for Men",
            category: "Wallets",
            gender: "men",
            price: 6000,
            discountPrice: 4999,
            stock: 9,
            featured: true,
            description: "A classic brown wallet with a compact bi-fold design for everyday use.",
            image: "images/wallet-product.jpg"
        }
    ];

    const cartStorageKey = "auraAshFrontendDemoCart";
    const pageLinks = [
        ["Home", "index.html", "home"],
        ["Men", "men.html", "men"],
        ["Women", "women.html", "women"],
        ["Shop", "shop.html", "shop"],
        ["About", "about.html", "about"],
        ["Contact", "contact.html", "contact"],
        ["FAQs", "faqs.html", "faqs"],
        ["Track Order", "track-order.html", "track-order"]
    ];

    function formatPrice(amount) {
        return `Rs. ${new Intl.NumberFormat("en-PK").format(amount)}`;
    }

    function getCart() {
        const storedCart = localStorage.getItem(cartStorageKey);
        if (storedCart === null) {
            return [];
        }

        const parsedCart = JSON.parse(storedCart);
        if (!Array.isArray(parsedCart)) {
            throw new Error("The browser demo cart has an invalid format.");
        }

        return parsedCart.filter((item) =>
            item &&
            products.some((product) => product.id === Number(item.productId)) &&
            Number.isInteger(Number(item.quantity)) &&
            Number(item.quantity) > 0
        ).map((item) => ({
            productId: Number(item.productId),
            quantity: Number(item.quantity)
        }));
    }

    function updateCartBadge() {
        const badge = document.querySelector("[data-cart-count]");
        const link = document.querySelector("[data-cart-link]");
        const count = getCart().reduce((total, item) => total + item.quantity, 0);
        if (badge && link) {
            badge.textContent = String(count);
            badge.hidden = count === 0;
            link.setAttribute("aria-label", `Shopping bag, ${count} item${count === 1 ? "" : "s"}`);
        }
        document.querySelectorAll("[data-mobile-cart-count]").forEach((mobileBadge) => {
            mobileBadge.textContent = count > 0 ? `(${count})` : "";
        });
    }

    function saveCart(cart) {
        localStorage.setItem(cartStorageKey, JSON.stringify(cart));
        updateCartBadge();
        document.dispatchEvent(new CustomEvent("aura-cart-updated"));
    }

    function addToCart(productId, quantity) {
        const product = products.find((item) => item.id === Number(productId));
        const amount = Number(quantity);
        if (!product || !Number.isInteger(amount) || amount < 1 || amount > product.stock) {
            throw new Error("Choose a valid product quantity before adding it to the demo cart.");
        }

        const cart = getCart();
        const existingItem = cart.find((item) => item.productId === product.id);
        if (existingItem) {
            if (existingItem.quantity + amount > product.stock) {
                throw new Error(`Only ${product.stock} units are shown in this demo catalog.`);
            }
            existingItem.quantity += amount;
        } else {
            cart.push({ productId: product.id, quantity: amount });
        }

        saveCart(cart);
    }

    function createProductCard(product) {
        const article = document.createElement("article");
        article.className = "product-card";

        const imageLink = document.createElement("a");
        imageLink.className = "product-image product-image-link";
        imageLink.href = `product.html?id=${product.id}`;
        imageLink.setAttribute("aria-label", `View ${product.name}`);

        const image = document.createElement("img");
        image.className = "product-photo";
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";
        image.addEventListener("error", () => article.classList.add("asset-missing"), { once: true });
        imageLink.append(image);

        if (product.featured) {
            const badge = document.createElement("span");
            badge.className = "product-badge";
            badge.textContent = "FEATURED";
            imageLink.append(badge);
        }

        const info = document.createElement("div");
        info.className = "product-info";

        const category = document.createElement("p");
        category.className = "product-collection";
        category.textContent = `${product.category} · Aura & Ash`;

        const nameLink = document.createElement("a");
        nameLink.href = `product.html?id=${product.id}`;
        const name = document.createElement("h3");
        name.className = "product-name";
        name.textContent = product.name;
        nameLink.append(name);

        const price = document.createElement("div");
        price.className = "product-price";
        price.append(document.createTextNode(formatPrice(product.discountPrice || product.price)));
        if (product.discountPrice && product.discountPrice < product.price) {
            const oldPrice = document.createElement("del");
            oldPrice.textContent = formatPrice(product.price);
            price.append(oldPrice);
        }

        const action = document.createElement("a");
        action.className = "product-action";
        action.href = `product.html?id=${product.id}`;
        action.textContent = "View product";

        info.append(category, nameLink, price, action);
        article.append(imageLink, info);
        return article;
    }

    function renderProductCards(container, items) {
        container.replaceChildren(...items.map(createProductCard));
    }

    function getPageNavigation(currentPage) {
        return pageLinks.map(([label, href, page]) =>
            `<a href="${href}" data-page-link="${page}"${page === currentPage ? ' aria-current="page"' : ""}>${label}</a>`
        ).join("");
    }

    function renderHeader(currentPage) {
        const headerSlot = document.querySelector("[data-site-header]");
        if (!headerSlot) {
            return;
        }

        const navigation = getPageNavigation(currentPage);
        headerSlot.innerHTML = `
            <header class="site-header">
                <div class="navbar">
                    <a class="brand-mark" href="index.html" aria-label="Aura & Ash home">
                        <img src="../assets/images/logoo.png" alt="">
                        <span class="brand-wordmark">AURA <span>&amp; ASH</span></span>
                    </a>
                    <nav class="desktop-nav" aria-label="Main navigation">${navigation}</nav>
                    <div class="nav-actions">
                        <button class="icon-button search-toggle" type="button" aria-label="Search products" aria-expanded="false" aria-controls="product-search">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>
                        </button>
                        <a class="icon-button cart-link" href="cart.html" data-cart-link aria-label="Shopping bag, 0 items">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z"></path><path d="M9 9V6a3 3 0 0 1 6 0v3"></path></svg>
                            <span class="cart-count" data-cart-count hidden>0</span>
                        </a>
                        <button class="menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-menu">
                            <span></span><span></span><span></span>
                        </button>
                    </div>
                </div>
                <div class="search-panel" id="product-search" hidden>
                    <form action="shop.html" method="get">
                        <label for="search-input">Find something you love</label>
                        <div class="search-form-row">
                            <input id="search-input" name="q" type="search" placeholder="Search products..." autocomplete="off">
                            <button class="button button-navy" type="submit">Search</button>
                        </div>
                    </form>
                </div>
                <div class="mobile-scrim" hidden></div>
                <nav class="mobile-menu" id="mobile-menu" aria-label="Mobile navigation" aria-hidden="true">
                    <div class="mobile-menu-heading">
                        <span>Explore Aura &amp; Ash</span>
                        <button class="menu-close" type="button" aria-label="Close navigation menu">&times;</button>
                    </div>
                    ${navigation}
                    <a href="cart.html">Shopping bag <span data-mobile-cart-count></span></a>
                    <p class="menu-note">Timeless style, made for you.</p>
                </nav>
            </header>`;

        const searchPanel = headerSlot.querySelector("#product-search");
        const searchToggle = headerSlot.querySelector(".search-toggle");
        const searchInput = headerSlot.querySelector("#search-input");
        searchToggle.addEventListener("click", () => {
            const opening = searchPanel.hidden;
            searchPanel.hidden = !opening;
            searchToggle.setAttribute("aria-expanded", String(opening));
            if (opening) {
                searchInput.focus();
            }
        });

        const menu = headerSlot.querySelector("#mobile-menu");
        const menuToggle = headerSlot.querySelector(".menu-toggle");
        const menuClose = headerSlot.querySelector(".menu-close");
        const scrim = headerSlot.querySelector(".mobile-scrim");
        const closeMenu = () => {
            menu.classList.remove("open");
            menu.setAttribute("aria-hidden", "true");
            scrim.hidden = true;
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");
            document.body.classList.remove("menu-open");
        };
        menuToggle.addEventListener("click", () => {
            const opening = !menu.classList.contains("open");
            menu.classList.toggle("open", opening);
            menu.setAttribute("aria-hidden", String(!opening));
            scrim.hidden = !opening;
            menuToggle.setAttribute("aria-expanded", String(opening));
            menuToggle.setAttribute("aria-label", opening ? "Close navigation menu" : "Open navigation menu");
            document.body.classList.toggle("menu-open", opening);
            if (opening) {
                menuClose.focus();
            }
        });
        menuClose.addEventListener("click", closeMenu);
        scrim.addEventListener("click", closeMenu);
        menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
                if (!searchPanel.hidden) {
                    searchPanel.hidden = true;
                    searchToggle.setAttribute("aria-expanded", "false");
                }
            }
        });
    }

    function renderFooter() {
        const footerSlot = document.querySelector("[data-site-footer]");
        if (!footerSlot) {
            return;
        }

        footerSlot.innerHTML = `
            <footer class="site-footer">
                <div class="footer-grid page-width">
                    <div class="footer-about">
                        <a class="footer-wordmark" href="index.html">Aura <span>&amp; Ash</span></a>
                        <p>Discover your unique style with Aura &amp; Ash. Fashion designed to make every moment special.</p>
                        <div class="social-links" aria-label="Social media">
                            <a href="https://www.instagram.com/shopaura_n_ash/" target="_blank" rel="noopener noreferrer">Instagram</a>
                            <a href="https://www.facebook.com/share/1DZDYvVPva/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer">Facebook</a>
                            <a href="https://www.tiktok.com/@shopaura_n_ash" target="_blank" rel="noopener noreferrer">TikTok</a>
                        </div>
                    </div>
                    <div class="footer-links">
                        <h2>SHOP</h2>
                        <a href="shop.html">All Products</a>
                        <a href="men.html">Men's Collection</a>
                        <a href="women.html">Women's Collection</a>
                        <a href="cart.html">Shopping Bag</a>
                        <a href="checkout.html">Checkout Demo</a>
                    </div>
                    <div class="footer-links">
                        <h2>INFORMATION</h2>
                        <a href="about.html">About Us</a>
                        <a href="contact.html">Contact Us</a>
                        <a href="faqs.html">FAQs</a>
                        <a href="track-order.html">Track Order</a>
                    </div>
                    <div class="footer-links">
                        <h2>GET IN TOUCH</h2>
                        <a href="https://wa.me/923264546934" target="_blank" rel="noopener noreferrer">WhatsApp support</a>
                        <a href="mailto:shop@auraandashco.com">shop@auraandashco.com</a>
                        <span class="footer-location">Pakistan</span>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; ${new Date().getFullYear()} Aura &amp; Ash. All Rights Reserved. <span>Frontend preview · No live ordering</span></p>
                </div>
            </footer>`;
    }

    renderHeader(document.body.dataset.page || "");
    renderFooter();
    updateCartBadge();
    document.addEventListener("aura-cart-updated", updateCartBadge);

    window.AuraAsh = Object.freeze({
        products,
        formatPrice,
        getCart,
        saveCart,
        addToCart,
        renderProductCards
    });
})();
