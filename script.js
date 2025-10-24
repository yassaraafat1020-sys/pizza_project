let cart = JSON.parse(localStorage.getItem('cart')) || [];
let total = 0;
const DELIVERY_FEE = 5; // example delivery fee
const FREE_DELIVERY_THRESHOLD = 100;

const pizzaPrices = {
    'margherita': { 'small': 25, 'medium': 30, 'large': 35 },
    'pepperoni': { 'small': 30, 'medium': 35, 'large': 40 },
    'hawaiian': { 'small': 28, 'medium': 33, 'large': 38 },
    'veggie': { 'small': 26, 'medium': 31, 'large': 36 },
    'meat': { 'small': 35, 'medium': 40, 'large': 45 },
    'bbq': { 'small': 32, 'medium': 37, 'large': 42 },
    'supreme': { 'small': 34, 'medium': 39, 'large': 44 },
    'buffalo': { 'small': 31, 'medium': 36, 'large': 41 },
    'fourcheese': { 'small': 29, 'medium': 34, 'large': 39 }
};

function getPrice(pizzaId) {
    const sizeSelect = document.getElementById(`size-${pizzaId}`);
    if (!sizeSelect) return 0;
    const selectedSize = sizeSelect.value;
    return pizzaPrices[pizzaId][selectedSize];
}

function getSize(pizzaId) {
    const sizeSelect = document.getElementById(`size-${pizzaId}`);
    if (!sizeSelect) return '';
    const selectedOption = sizeSelect.options[sizeSelect.selectedIndex];
    // Returns "Small", "Medium", "Large"
    return selectedOption.text.split(' - ')[0];
}

function updatePrice(pizzaId) {
    // safe update only if element exists
    if (!document.getElementById(`price-${pizzaId}`)) return;
    const price = getPrice(pizzaId);
    document.getElementById(`price-${pizzaId}`).textContent = `$${price.toFixed(2)}`;
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}
function showPopup(message) {
  // Create popup element
  const popup = document.createElement("div");
  popup.textContent = message;

  // Style it (inline for simplicity)
  Object.assign(popup.style, {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    background: "#333",
    color: "#fff",
    padding: "10px 20px",
    borderRadius: "8px",
    fontFamily: "sans-serif",
    fontSize: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
    zIndex: 9999,
    opacity: "1",
    transition: "opacity 0.3s ease"
  });

  // Add it to the page
  document.body.appendChild(popup);

  // Fade out and remove after 1 second
  setTimeout(() => {
    popup.style.opacity = "0";
    setTimeout(() => popup.remove(), 300); // wait for fade-out
  }, 3000);
}

function addToCart(baseName, price, size) {
    const name = `${baseName} (${size})`;
    const existingItem = cart.find(item => item.name === name && item.price === price);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price: Number(price), quantity: 1 });
    }

    saveCart();
    updateCart();
    showPopup(`Added to cart: ${name} - $${price.toFixed(2)}`);
}

function updateCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    total = 0;

    cart.forEach((item, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            ${item.name} - $${Number(item.price).toFixed(2)} x ${item.quantity}
            <button onclick="changeQty(${index}, -1)">-</button>
            <button onclick="changeQty(${index}, 1)">+</button>
            <button onclick="removeFromCart(${index})">Remove</button>
        `;
        cartItems.appendChild(li);
        total += item.price * item.quantity;
    });

    document.getElementById('total').textContent = total.toFixed(2);

    const totalItems = cart.reduce((sum, it) => sum + it.quantity, 0);
    document.getElementById('cart-count').textContent = totalItems;

    // control Order Now button
    const orderButton = document.getElementById('order-now-btn');
    if (orderButton) {
        orderButton.disabled = totalItems === 0;
        if (totalItems === 0) {
            orderButton.classList.add('disabled-btn');
        } else {
            orderButton.classList.remove('disabled-btn');
        }
    }

    saveCart();
}

function removeFromCart(index) {
    if (index < 0 || index >= cart.length) return;
    cart.splice(index, 1);
    saveCart();
    updateCart();
}

function changeQty(index, delta) {
    if (!cart[index]) return;
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    updateCart();
}

function openCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty. Please add items before checking out.');
        return;
    }

    closeCart();

    // fill checkout items and recalc totals
    const checkoutItems = document.getElementById('checkout-items');
    checkoutItems.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.name} - $${Number(item.price).toFixed(2)} x ${item.quantity}`;
        checkoutItems.appendChild(li);
        subtotal += item.price * item.quantity;
    });

    // delivery logic
    let delivery = 0;
    if (subtotal < FREE_DELIVERY_THRESHOLD) delivery = DELIVERY_FEE;

    const finalTotal = subtotal + delivery;

    document.getElementById('checkout-subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('checkout-delivery').textContent = delivery.toFixed(2);
    document.getElementById('checkout-total').textContent = finalTotal.toFixed(2);

    document.getElementById('checkout').style.display = 'flex';
}

function closeCheckout() {
    document.getElementById('checkout').style.display = 'none';
}

function openImageModal(src) {
    document.getElementById('full-image').src = src;
    document.getElementById('image-modal').style.display = 'flex';
}

function closeImageModal() {
    document.getElementById('image-modal').style.display = 'none';
}

function closeCart() {
    document.getElementById('cart').style.display = 'none';
}

document.querySelectorAll('a[href="#cart"]').forEach(a => {
    a.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('cart').style.display = 'flex';
        updateCart(); // ensure values updated when opening
    });
});

document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const payment = document.getElementById('payment').value;

    if (!name || !email || !phone || !address || !payment) {
        alert('Please fill in all customer details and select a payment method.');
        return;
    }

    if (cart.length === 0) {
        alert('Your cart is empty. Please add items before checking out.');
        return;
    }

    // compute final total again to show correct value
    let subtotal = cart.reduce((sum, it) => sum + it.price * it.quantity, 0);
    let delivery = subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
    let finalTotal = subtotal + delivery;

    // simulate order placement (here you could call server API)
    alert(`Order Placed Successfully!
Name: ${name}
Email: ${email}
Delivery To: ${address}
Total: $${finalTotal.toFixed(2)}
Payment: ${payment}`);

    // clear cart
    cart = [];
    saveCart();
    updateCart();
    closeCheckout();
});

// initialize UI prices & cart on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    Object.keys(pizzaPrices).forEach(key => {
        // only update if the select/price element exists on the page
        if (document.getElementById(`size-${key}`)) updatePrice(key);
    });
    updateCart();
});
