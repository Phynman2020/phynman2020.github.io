const DELIVERY_FEE = 2.50;
const DELIVERY_MINIMUM = 15;

document.querySelector("#minimum-info").textContent = `Delivery from £${DELIVERY_MINIMUM}`;

const now = new Date();
const day = now.getDay();
const hour = now.getHours();
const isOpen = day !== 2 && hour >= 16 && hour < 23;

const openStatus = document.querySelector("#open-status");
openStatus.textContent = isOpen ? "Open now" : "Closed now";
openStatus.classList.toggle("open", isOpen);

const menu = [
    {
        id: 1, name: "Spring Rolls", price: 4.50, category: "Starters",
        image: "images/spring-rolls.webp",
        description: "Crispy rolls filled with mixed vegetables",
        tags: ["Vegetarian"]
    },
    {
        id: 2, name: "Chicken Wings", price: 6.80, category: "Starters",
        image: "images/chicken-wings.webp",
        description: "Fried wings with salt, pepper and chilli",
        tags: ["Spicy"]
    },
    {
        id: 3, name: "Sweet & Sour Chicken", price: 8.90, category: "Mains",
        image: "images/sweet-sour-chicken.webp",
        description: "Crispy chicken with peppers and pineapple",
        tags: []
    },
    {
        id: 4, name: "Beef in Black Bean Sauce", price: 9.50, category: "Mains",
        image: "images/beef-black-bean.webp",
        description: "Tender beef with onions and green peppers",
        tags: []
    },
    {
        id: 5, name: "Egg Fried Rice", price: 3.80, category: "Sides",
        image: "images/egg-fried-rice.webp",
        description: "Wok-fried rice with egg and spring onion",
        tags: ["Vegetarian"]
    },
    {
        id: 6, name: "Chow Mein", price: 7.90, category: "Sides",
        image: "images/chow-mein.webp",
        description: "Stir-fried noodles with chicken and vegetables",
        tags: []
    }
];

const menuList = document.querySelector("#menu-list");
const categoryNav = document.querySelector("#category-nav");

const categories = [];
menu.forEach(function (item) {
    if (!categories.includes(item.category)) {
        categories.push(item.category);
    }
});

function renderMenu(list) {
    menuList.innerHTML = "";
    categoryNav.innerHTML = "";

    if (list.length === 0) {
        menuList.innerHTML = "<p>No dishes found. Try another word.</p>";
        return;
    }

    categories.forEach(function (category) {
        const dishes = list.filter(function (item) {
            return item.category === category;
        });

        if (dishes.length === 0) {
            return;
        }

        categoryNav.innerHTML += `<a href="#${category}">${category}</a>`;
        menuList.innerHTML += `<h2 id="${category}">${category}</h2>`;

        let cards = "";
        dishes.forEach(function (item) {
            let tags = "";
            item.tags.forEach(function (tag) {
                tags += `<span class="tag">${tag}</span>`;
            });

            cards += `
                <div class="dish">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="dish-info">
                        <h3>${item.name}</h3>
                        <p class="description">${item.description}</p>
                        <p>${tags}</p>
                        <p class="price">£${item.price.toFixed(2)}</p>
                        <button onclick="addToCart(${item.id}, this)">Add</button>
                    </div>
                </div>
            `;
        });

        menuList.innerHTML += `<div class="dish-grid">${cards}</div>`;
    });
}

renderMenu(menu);

const searchInput = document.querySelector("#search");

searchInput.addEventListener("input", function () {
    const text = searchInput.value.toLowerCase();
    const results = menu.filter(function (item) {
        const words = `${item.name} ${item.description} ${item.tags.join(" ")}`;
        return words.toLowerCase().includes(text);
    });
    renderMenu(results);
    highlightCategory();
});

function highlightCategory() {
    const links = document.querySelectorAll("#category-nav a");
    const headings = document.querySelectorAll("#menu-list h2");
    let current = 0;

    headings.forEach(function (heading, index) {
        if (heading.getBoundingClientRect().top <= 100) {
            current = index;
        }
    });

    const bottom = window.scrollY + window.innerHeight;
    if (bottom >= document.documentElement.scrollHeight - 2) {
        current = headings.length - 1;
    }

    links.forEach(function (link, index) {
        link.classList.toggle("active", index === current);
    });
}

window.addEventListener("scroll", highlightCategory);
highlightCategory();

const cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart(id, button) {
    const dish = menu.find(function (item) {
        return item.id === id;
    });
    const found = cart.find(function (item) {
        return item.id === id;
    });

    if (found) {
        found.qty += 1;
    } else {
        cart.push({ id: dish.id, name: dish.name, price: dish.price, qty: 1 });
    }

    renderCart();

    button.textContent = "Added ✓";
    setTimeout(function () {
        button.textContent = "Add";
    }, 1000);
}

function changeQty(id, change) {
    const index = cart.findIndex(function (item) {
        return item.id === id;
    });

    cart[index].qty += change;

    if (cart[index].qty === 0) {
        cart.splice(index, 1);
    }

    renderCart();
}

function clearCart() {
    cart.splice(0, cart.length);
    renderCart();
}

function getSubtotal() {
    let subtotal = 0;
    cart.forEach(function (item) {
        subtotal += item.price * item.qty;
    });
    return subtotal;
}

function renderCart() {
    const cartList = document.querySelector("#cart-list");
    cartList.innerHTML = "";
    let total = getSubtotal();
    let count = 0;

    if (cart.length === 0) {
        cartList.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach(function (item) {
        cartList.innerHTML += `
            <p class="row">
                ${item.name} £${(item.price * item.qty).toFixed(2)}
                <span class="stepper">
                    <button onclick="changeQty(${item.id}, -1)">−</button>
                    <span class="qty">${item.qty}</span>
                    <button onclick="changeQty(${item.id}, 1)">+</button>
                </span>
            </p>
        `;
        count = count + item.qty;
    });

    const method = document.querySelector('input[name="method"]:checked').value;
    let fee = 0;
    if (method === "delivery" && cart.length > 0) {
        fee = DELIVERY_FEE;
    }
    total += fee;

    const hint = document.querySelector("#delivery-hint");
    const missing = DELIVERY_MINIMUM - getSubtotal();
    hint.textContent = `Add £${missing.toFixed(2)} more for delivery`;
    hint.hidden = !(method === "delivery" && cart.length > 0 && missing > 0);

    document.querySelector("#fee").textContent = fee.toFixed(2);
    document.querySelector("#count").textContent = count;
    document.querySelector("#total").textContent = total.toFixed(2);

    const cartBar = document.querySelector("#cart-bar");
    cartBar.textContent = `View cart (${count}) £${total.toFixed(2)}`;
    cartBar.hidden = count === 0;

    localStorage.setItem("cart", JSON.stringify(cart));
}

renderCart();

const orderForm = document.querySelector("#order-form");

orderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const message = document.querySelector("#form-message");

    if (cart.length === 0) {
        message.textContent = "Please add some dishes first.";
        return;
    }

    const method = document.querySelector('input[name="method"]:checked').value;

    const subtotal = getSubtotal();
    if (method === "delivery" && subtotal < DELIVERY_MINIMUM) {
        message.textContent = `Delivery starts at £${DELIVERY_MINIMUM}. Please add £${(DELIVERY_MINIMUM - subtotal).toFixed(2)} more.`;
        return;
    }

    const lines = [];
    cart.forEach(function (item) {
        lines.push(`${item.qty} x ${item.name}`);
    });
    lines.push(`Total: £${document.querySelector("#total").textContent}`);
    lines.push(`Name: ${document.querySelector("#name").value}`);
    lines.push(`Phone: ${document.querySelector("#phone").value}`);
    lines.push(`Method: ${method}`);
    if (method === "delivery") {
        lines.push(`Address: ${addressInput.value}`);
    }

    message.textContent = "";
    document.querySelector("#confirm-text").textContent = lines.join("\n");
    confirmDialog.showModal();
});

const confirmDialog = document.querySelector("#confirm-dialog");

document.querySelector("#back-button").addEventListener("click", function () {
    confirmDialog.close();
});

document.querySelector("#confirm-button").addEventListener("click", function () {
    const name = document.querySelector("#name").value;
    document.querySelector("#form-message").textContent = `Thank you, ${name}! This is a demo, so no order was sent.`;
    orderForm.reset();
    addressField.hidden = false;
    addressInput.required = true;
    clearCart();
    confirmDialog.close();
});

const addressField = document.querySelector("#address-field");
const addressInput = document.querySelector("#address");
const methodInputs = document.querySelectorAll('input[name="method"]');

methodInputs.forEach(function (input) {
    input.addEventListener("change", function () {
        const isDelivery = input.value === "delivery";
        addressField.hidden = !isDelivery;
        addressInput.required = isDelivery;
        renderCart();
    });
});
