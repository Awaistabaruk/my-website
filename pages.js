(() => {
    const app = window.AuraAsh;
    const page = document.body.dataset.page;
    const products = app.products;

    function renderCatalog() {
        const grid = document.querySelector("#product-grid");
        if (!grid) {
            return;
        }

        const search = document.querySelector("#catalog-search");
        const category = document.querySelector("#category-filter");
        const sort = document.querySelector("#sort-filter");
        const empty = document.querySelector("#catalog-empty");
        const countLabel = document.querySelector("#catalog-count");
        const searchParams = new URLSearchParams(window.location.search);
        const initialQuery = searchParams.get("q") || "";
        search.value = initialQuery;

        const gender = page === "men" || page === "women" ? page : "all";

        function update() {
            const query = search.value.trim().toLocaleLowerCase();
            let visible = products.filter((product) => {
                const matchesGender = gender === "all" || product.gender === gender;
                const matchesCategory = category.value === "all" || product.category === category.value;
                const matchesQuery = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(query);
                return matchesGender && matchesCategory && matchesQuery;
            });

            if (sort.value === "price-low") {
                visible = [...visible].sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
            } else if (sort.value === "price-high") {
                visible = [...visible].sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
            } else if (sort.value === "name") {
                visible = [...visible].sort((a, b) => a.name.localeCompare(b.name));
            } else {
                visible = [...visible].sort((a, b) => Number(b.featured) - Number(a.featured));
            }

            app.renderProductCards(grid, visible);
            empty.hidden = visible.length > 0;
            countLabel.textContent = `${visible.length} product${visible.length === 1 ? "" : "s"}`;
        }

        search.addEventListener("input", update);
        category.addEventListener("change", update);
        sort.addEventListener("change", update);
        update();
    }

    function renderProductDetail() {
        const panel = document.querySelector("#product-detail");
        if (!panel) {
            return;
        }

        const id = Number(new URLSearchParams(window.location.search).get("id"));
        const product = products.find((item) => item.id === id);
        const missing = document.querySelector("#product-not-found");
        if (!product) {
            panel.hidden = true;
            missing.hidden = false;
            return;
        }

        const image = panel.querySelector(".detail-photo");
        image.src = product.image;
        image.alt = product.name;
        image.addEventListener("error", () => panel.classList.add("asset-missing"), { once: true });
        panel.querySelector(".detail-category").textContent = `${product.gender} / ${product.category}`;
        panel.querySelector(".detail-name").textContent = product.name;
        panel.querySelector(".detail-description").textContent = product.description;
        panel.querySelector(".detail-price").textContent = app.formatPrice(product.discountPrice || product.price);
        if (product.discountPrice && product.discountPrice < product.price) {
            const oldPrice = document.createElement("del");
            oldPrice.textContent = app.formatPrice(product.price);
            panel.querySelector(".detail-price").append(oldPrice);
        }
        panel.querySelector(".detail-stock").textContent = product.stock > 0 ? "In stock in this demo catalog" : "Out of stock in this demo catalog";
        const quantity = panel.querySelector("[name='quantity']");
        quantity.max = String(product.stock);

        panel.querySelector("#add-to-cart").addEventListener("click", () => {
            const feedback = panel.querySelector("#product-feedback");
            try {
                app.addToCart(product.id, Number(quantity.value));
                feedback.textContent = "Added to your browser's demo cart. No order has been placed.";
                feedback.className = "form-feedback success";
            } catch (error) {
                feedback.textContent = error.message;
                feedback.className = "form-feedback error";
            }
        });
    }

    function renderCart() {
        const list = document.querySelector("#cart-items");
        if (!list) {
            return;
        }

        const empty = document.querySelector("#cart-empty");
        const cartContents = document.querySelector("#cart-contents");
        const subtotal = document.querySelector("#cart-subtotal");

        function update() {
            const cart = app.getCart();
            list.replaceChildren();
            empty.hidden = cart.length > 0;
            cartContents.hidden = cart.length === 0;
            let total = 0;

            cart.forEach((entry) => {
                const product = products.find((item) => item.id === entry.productId);
                if (!product) {
                    return;
                }

                const unitPrice = product.discountPrice || product.price;
                total += unitPrice * entry.quantity;

                const row = document.createElement("article");
                row.className = "cart-line";

                const imageLink = document.createElement("a");
                imageLink.href = `product.html?id=${product.id}`;
                const image = document.createElement("img");
                image.src = product.image;
                image.alt = product.name;
                image.loading = "lazy";
                image.addEventListener("error", () => row.classList.add("asset-missing"), { once: true });
                imageLink.append(image);

                const detail = document.createElement("div");
                detail.className = "cart-line-info";
                const name = document.createElement("a");
                name.href = `product.html?id=${product.id}`;
                name.className = "cart-line-name";
                name.textContent = product.name;
                const category = document.createElement("p");
                category.textContent = product.category;
                const price = document.createElement("strong");
                price.textContent = app.formatPrice(unitPrice);
                detail.append(name, category, price);

                const controls = document.createElement("div");
                controls.className = "cart-line-controls";
                const label = document.createElement("label");
                label.textContent = "Qty";
                const input = document.createElement("input");
                input.type = "number";
                input.min = "1";
                input.max = String(product.stock);
                input.value = String(entry.quantity);
                input.setAttribute("aria-label", `Quantity for ${product.name}`);
                input.dataset.quantity = String(product.id);
                label.append(input);
                const lineTotal = document.createElement("strong");
                lineTotal.textContent = app.formatPrice(unitPrice * entry.quantity);
                const remove = document.createElement("button");
                remove.type = "button";
                remove.className = "text-button";
                remove.dataset.remove = String(product.id);
                remove.textContent = "Remove";
                controls.append(label, lineTotal, remove);

                row.append(imageLink, detail, controls);
                list.append(row);
            });

            subtotal.textContent = app.formatPrice(total);
        }

        list.addEventListener("change", (event) => {
            const input = event.target.closest("[data-quantity]");
            if (!input) {
                return;
            }

            const productId = Number(input.dataset.quantity);
            const product = products.find((item) => item.id === productId);
            const quantity = Math.min(product.stock, Math.max(1, Number(input.value) || 1));
            const cart = app.getCart();
            const entry = cart.find((item) => item.productId === productId);
            if (entry) {
                entry.quantity = quantity;
                app.saveCart(cart);
                update();
            }
        });

        list.addEventListener("click", (event) => {
            const button = event.target.closest("[data-remove]");
            if (!button) {
                return;
            }

            const productId = Number(button.dataset.remove);
            app.saveCart(app.getCart().filter((item) => item.productId !== productId));
            update();
        });

        document.addEventListener("aura-cart-updated", update);
        update();
    }

    function renderCheckout() {
        const form = document.querySelector("#checkout-form");
        if (!form) {
            return;
        }

        const summary = document.querySelector("#checkout-summary");
        const subtotalNode = document.querySelector("#checkout-subtotal");
        const shippingNode = document.querySelector("#checkout-shipping");
        const totalNode = document.querySelector("#checkout-total");
        const paymentNote = document.querySelector("#payment-note");
        const feedback = document.querySelector("#checkout-feedback");
        const freeShippingThreshold = 10000;
        const shippingByMethod = {
            cod: 250,
            bank: 100,
            easypaisa: 100,
            jazzcash: 100
        };

        function updateSummary() {
            const cart = app.getCart();
            summary.replaceChildren();
            let subtotal = 0;

            cart.forEach((entry) => {
                const product = products.find((item) => item.id === entry.productId);
                if (!product) {
                    return;
                }

                const lineTotal = (product.discountPrice || product.price) * entry.quantity;
                subtotal += lineTotal;
                const row = document.createElement("li");
                const image = document.createElement("img");
                image.src = product.image;
                image.alt = "";
                image.loading = "lazy";
                image.setAttribute("aria-hidden", "true");
                const name = document.createElement("span");
                name.textContent = `${product.name} × ${entry.quantity}`;
                const amount = document.createElement("strong");
                amount.textContent = app.formatPrice(lineTotal);
                row.append(image, name, amount);
                summary.append(row);
            });

            const method = form.querySelector("[name='payment_method']:checked")?.value || "cod";
            const shipping = subtotal >= freeShippingThreshold && subtotal > 0 ? 0 : shippingByMethod[method];
            subtotalNode.textContent = app.formatPrice(subtotal);
            shippingNode.textContent = shipping === 0 ? "FREE" : app.formatPrice(shipping);
            totalNode.textContent = app.formatPrice(subtotal + shipping);
            form.querySelector("button[type='submit']").disabled = cart.length === 0;
        }

        form.querySelectorAll("[name='payment_method']").forEach((input) => {
            input.addEventListener("change", () => {
                paymentNote.textContent = input.value === "cod"
                    ? "Cash on Delivery selected. This frontend demo does not submit an order."
                    : "Manual payment selected. No payment details or payment processing are connected in this demo.";
                updateSummary();
            });
        });

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            feedback.textContent = "Demo only: no order was submitted, saved, emailed, or paid. Checkout will connect to the backend in a later phase.";
            feedback.className = "form-feedback warning";
        });

        document.addEventListener("aura-cart-updated", updateSummary);
        updateSummary();
    }

    function setupOrderTrackingDemo() {
        const form = document.querySelector("#tracking-form");
        if (!form) {
            return;
        }

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const feedback = document.querySelector("#tracking-feedback");
            feedback.textContent = "Order lookup is not connected in this frontend preview. No order information was requested or retrieved.";
            feedback.className = "form-feedback warning";
        });
    }

    if (["shop", "men", "women"].includes(page)) {
        renderCatalog();
    } else if (page === "product") {
        renderProductDetail();
    } else if (page === "cart") {
        renderCart();
    } else if (page === "checkout") {
        renderCheckout();
    } else if (page === "track-order") {
        setupOrderTrackingDemo();
    }
})();
