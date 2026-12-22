
let cart = [];


/* =========================
   ADD PRODUCT TO CART
========================= */

function addToCart(name, price) {

    const existingProduct = cart.find(
        product => product.name === name
    );

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            name: name,
            price: Number(price),
            quantity: 1
        });
    }

    updateCart();

    alert(name + " added to your cart! 🛍️");
}


/* =========================
   UPDATE CART
========================= */

function updateCart() {

    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    if (!cartItems || !cartCount || !cartTotal) {
        console.error("Cart HTML elements are missing!");
        return;
    }

    cartItems.innerHTML = "";

    let total = 0;
    let itemCount = 0;

    if (cart.length === 0) {

        cartItems.innerHTML =
            '<p class="empty-cart">Your cart is empty.</p>';

    }

    cart.forEach((product, index) => {

        const itemTotal =
            product.price * product.quantity;

        total += itemTotal;
        itemCount += product.quantity;

        const item = document.createElement("div");

        item.className = "cart-item";

        item.innerHTML = `
            <div>
                <div class="cart-item-name">
                    ${product.name}
                </div>

                <div>
                    Rs ${product.price}
                </div>

                <div class="quantity-controls">

                    <button onclick="decreaseQuantity(${index})">
                        −
                    </button>

                    <span>${product.quantity}</span>

                    <button onclick="increaseQuantity(${index})">
                        +
                    </button>

                </div>

                <button
                    class="remove-button"
                    onclick="removeFromCart(${index})">
                    Remove
                </button>
            </div>

            <strong>Rs ${itemTotal}</strong>
        `;

        cartItems.appendChild(item);

    });

    cartCount.textContent = itemCount;
    cartTotal.textContent = "Rs " + total;

}


/* =========================
   INCREASE QUANTITY
========================= */

function increaseQuantity(index) {

    if (!cart[index]) return;

    cart[index].quantity++;

    updateCart();

}


/* =========================
   DECREASE QUANTITY
========================= */

function decreaseQuantity(index) {

    if (!cart[index]) return;

    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
    }

    updateCart();

}


/* =========================
   REMOVE PRODUCT
========================= */

function removeFromCart(index) {

    if (!cart[index]) return;

    cart.splice(index, 1);

    updateCart();

}


/* =========================
   OPEN CART
========================= */

function openCart() {

    const overlay = document.getElementById("cart-overlay");

    if (!overlay) {
        console.error("Cart overlay is missing!");
        return;
    }

    overlay.style.display = "block";

}


/* =========================
   CLOSE CART
========================= */

function closeCart() {

    const overlay = document.getElementById("cart-overlay");

    if (overlay) {
        overlay.style.display = "none";
    }

}


/* =========================
   OPEN CHECKOUT
========================= */

function openCheckout() {

    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const overlay = document.getElementById("checkout-overlay");

    if (!overlay) {
        console.error("Checkout overlay is missing!");
        return;
    }

    closeCart();

    updateCheckoutSummary();

    overlay.style.display = "block";

}


/* =========================
   CLOSE CHECKOUT
========================= */

function closeCheckout() {

    const overlay = document.getElementById("checkout-overlay");

    if (overlay) {
        overlay.style.display = "none";
    }

}


/* =========================
   CHECKOUT SUMMARY
========================= */

function updateCheckoutSummary() {

    const summary =
        document.getElementById("checkout-summary");

    const totalElement =
        document.getElementById("checkout-total");

    if (!summary || !totalElement) {
        console.error("Checkout summary elements are missing!");
        return;
    }

    summary.innerHTML = "";

    let total = 0;

    cart.forEach(product => {

        const productTotal =
            product.price * product.quantity;

        total += productTotal;

        const item = document.createElement("div");

        item.className = "checkout-item";

        const productName = document.createElement("span");
        productName.textContent =
            product.name + " × " + product.quantity;

        const price = document.createElement("strong");
        price.textContent = "Rs " + productTotal;

        item.appendChild(productName);
        item.appendChild(price);

        summary.appendChild(item);

    });

    totalElement.textContent = "Rs " + total;

}


/* =========================
   PLACE ORDER
========================= */

function placeOrder() {

    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const name =
        document.getElementById("customer-name")?.value.trim();

    const countryCode =
        document.getElementById("customer-country-code")?.value;

    const nationalPhone =
        document.getElementById("customer-phone")?.value.trim();

    // Keep only digits in the number entered by the customer.
    const phoneDigits = (nationalPhone || "").replace(/\D/g, "");

    // The order and WhatsApp message use the complete international number.
    const phone = countryCode + phoneDigits;

    const address =
        document.getElementById("customer-address")?.value.trim();

    const selectedPayment =
        document.querySelector('input[name="payment"]:checked');


    /* CHECK CUSTOMER DETAILS */

    if (!name) {
        alert("Please enter your name.");
        return;
    }

    if (!countryCode || !nationalPhone || !phoneDigits) {
        alert("Please select your country code and enter your phone number.");
        return;
    }

    if (countryCode === "+230" && phoneDigits.length !== 8) {
        alert("Mauritius phone numbers must contain 8 digits.");
        return;
    }

    if (countryCode !== "+230" &&
        (phoneDigits.length < 6 || phoneDigits.length > 14)) {
        alert("Please enter a valid phone number for the selected country.");
        return;
    }

    if (!address) {
        alert("Please enter your delivery address.");
        return;
    }

    if (!selectedPayment) {
        alert("Please choose a payment method.");
        return;
    }


    /* CHECK PAYMENT METHOD */

    const paymentMethod = selectedPayment.value;

    if (paymentMethod !== "arrival" && paymentMethod !== "juice") {

        alert("Please choose Pay by Juice or Pay on Arrival.");

        return;
    }


    /* CALCULATE TOTAL */

    let total = 0;

    cart.forEach(product => {
        total += product.price * product.quantity;
    });


    /* GENERATE ORDER NUMBER */

    const orderNumber =
        "HG-" + Date.now().toString().slice(-8);


    /* CREATE ORDER */

    const order = {

        orderNumber: orderNumber,

        customer: {
            name: name,
            phone: phone,
            address: address
        },

        products: cart.map(product => ({ ...product })),

        total: total,

        paymentMethod: paymentMethod === "juice"
            ? "Pay by Juice"
            : "Pay on Arrival",

        status: paymentMethod === "juice"
            ? "Awaiting Juice payment confirmation"
            : "Awaiting confirmation",

        date: new Date().toISOString()

    };


    /* PREPARE WHATSAPP MESSAGE */

    const message =

        "Assalamu Alaikum! 🌸\n\n" +

        "NEW ORDER FROM HAYAA & GRACE\n\n" +

        "Order Number: " + orderNumber + "\n\n" +

        "CUSTOMER DETAILS\n" +

        "Name: " + name + "\n" +

        "Phone: " + phone + "\n" +

        "Address: " + address + "\n\n" +

        "ORDER DETAILS\n" +

        cart.map(product =>
            product.name +
            " × " + product.quantity +
            " = Rs " +
            (product.price * product.quantity)
        ).join("\n") +

        "\n\nTOTAL: Rs " + total +

        "\n\nPayment Method: " +
        (paymentMethod === "juice"
            ? "Pay by Juice (awaiting payment confirmation)"
            : "Pay on Arrival") +

        "\n\nPlease confirm this order. Thank you! 🌷";


    /* WHATSAPP NUMBER */

    const phoneNumber = "23058220949";

    const whatsappURL =
        "https://wa.me/" +
        phoneNumber +
        "?text=" +
        encodeURIComponent(message);


    /* SHOW SUCCESS MESSAGE */

    const orderNumberElement =
        document.getElementById("order-number");

    const paymentStatusElement =
        document.getElementById("order-payment-status");

    const successOverlay =
        document.getElementById("order-success-overlay");

    if (!orderNumberElement || !paymentStatusElement || !successOverlay) {

        alert("Order confirmation elements are missing in the HTML.");
        return;

    }

    orderNumberElement.textContent = orderNumber;

    paymentStatusElement.textContent =
        paymentMethod === "juice"
            ? "Send the pre-filled WhatsApp message to request Juice payment instructions. Your order is not confirmed yet."
            : "Send the pre-filled WhatsApp message to request confirmation. Please prepare the exact amount payable.";


    /* OPEN WHATSAPP BEFORE CLEARING CART */

    window.open(whatsappURL, "_blank");


    /* SHOW ORDER SUCCESS */

    closeCheckout();

    successOverlay.style.display = "block";


    /* EMPTY CART */

    // Keep the cart until the customer has sent the message.
    updateCart();

}


/* =========================
   CLOSE ORDER SUCCESS
========================= */

function closeOrderSuccess() {

    const overlay =
        document.getElementById("order-success-overlay");

    if (overlay) {
        overlay.style.display = "none";
    }

}


/* =========================
   WHATSAPP CHECKOUT
========================= */

function checkoutWhatsApp() {

    if (cart.length === 0) {

        alert("Your cart is empty.");

        return;

    }

    let total = 0;

    const message =

        "Assalamu Alaikum! 🌸\n\n" +

        "I would like to order from Hayaa & Grace:\n\n" +

        cart.map(product => {

            const productTotal =
                product.price * product.quantity;

            total += productTotal;

            return (
                product.name +
                " × " + product.quantity +
                " = Rs " + productTotal
            );

        }).join("\n") +

        "\n\nTotal: Rs " + total +

        "\n\nPlease let me know the delivery details. Thank you! 🌷";


    const phoneNumber = "23058220949";

    const whatsappURL =
        "https://wa.me/" +
        phoneNumber +
        "?text=" +
        encodeURIComponent(message);

    window.open(whatsappURL, "_blank");

}
function addSelectedProduct(button, name, price) {
 const card = button.closest('.product-card');
 const colour = card.querySelector('.product-colour').value;
 const fabric = card.querySelector('.product-fabric')?.value;
 addToCart(name + ' - ' + colour + (fabric ? ' - ' + fabric : ''), price);
}
