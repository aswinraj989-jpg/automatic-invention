const products = [
    { id: 1, name: "Laptop", price: 800, photo: "C:/Users/hp/OneDrive/Desktop/WEBSITE/LAPTOP.avif" },
    { id: 2, name: "Phone", price: 500, photo: "C:/Users/hp/OneDrive/Desktop/WEBSITE/phones.jpeg" },
    { id: 3, name: "Headphones", price: 100, photo: "C:/Users/hp/OneDrive/Desktop/WEBSITE/Headphones.webp" },
    { id: 4, name: "Mouse", price: 25, photo: "C:/Users/hp/OneDrive/Desktop/WEBSITE/Mouses.jpeg" },
    { id: 5, name: "Keyboard", price: 45, photo: "C:/Users/hp/OneDrive/Desktop/WEBSITE/Keyboard.jpeg" },
    { id: 6, name: "Charger", price: 30, photo: "C:/Users/hp/OneDrive/Desktop/WEBSITE/CHARGER.webp" }
];

let cart = {};
let lastOrder = null;
let orders = {};

// Load orders from localStorage on page load
window.onload = function() {
    const saved = localStorage.getItem('orders');
    if (saved) orders = JSON.parse(saved);
    renderProducts();
};

function renderProducts() {
    const productsDiv = document.getElementById('products');
    productsDiv.innerHTML = '';
    products.forEach(product => {
        const div = document.createElement('div');
        div.className = 'product';
        div.innerHTML = `
            <img src="${product.photo}" alt="${product.name}" style="width:100%;height:300px;object-fit:cover;margin-bottom:12px;">
            <h2>${product.name}</h2>
            <p>Price: $${product.price}</p>
            <button onclick="addToCart(${product.id})">Add to Cart</button>
        `;
        productsDiv.appendChild(div);
    });

    // Add Track Delivery by Order ID button and input
    let trackDiv = document.getElementById('track-order-div');
    if (!trackDiv) {
        trackDiv = document.createElement('div');
        trackDiv.id = 'track-order-div';
        trackDiv.style.margin = "2em 0";
        productsDiv.parentNode.insertBefore(trackDiv, productsDiv.nextSibling);
    }
    trackDiv.innerHTML = `
        <h3>Track Delivery by Order ID</h3>
        <input id="trackInputMain" placeholder="Enter Order No" style="padding:5px;">
        <button onclick="trackAnyOrderMain()" style="padding:5px 10px;">Track</button>
    `;

    renderCart();
}

function addToCart(productId) {
    if (!cart[productId]) {
        cart[productId] = 1;
    } else {
        cart[productId]++;
    }
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const count = Object.values(cart).reduce((a, b) => a + b, 0);
    document.getElementById('cart-count').innerText = count;
}

function renderCart() {
    let cartDiv = document.getElementById('cart-details');
    if (!cartDiv) {
        cartDiv = document.createElement('div');
        cartDiv.id = 'cart-details';
        document.body.appendChild(cartDiv);
    }
    let html = '<h3>Cart Details</h3>';
    if (Object.keys(cart).length === 0) {
        html += '<p>Cart is empty.</p>';
    } else {
        html += `
            <table class="cart-table">
                <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                    <th>Action</th>
                </tr>
        `;
        let grandTotal = 0;
        for (const id in cart) {
            const product = products.find(p => p.id == id);
            const qty = cart[id];
            const total = product.price * qty;
            grandTotal += total;
            html += `
                <tr>
                    <td>${product.name}</td>
                    <td>${qty}</td>
                    <td>$${product.price.toFixed(2)}</td>
                    <td>$${total.toFixed(2)}</td>
                    <td>
                        <button onclick="removeFromCart(${product.id})">Remove</button>
                    </td>
                </tr>
            `;
        }
        html += `
                <tr>
                    <td colspan="4" style="text-align:right"><strong>Grand Total</strong></td>
                    <td><strong>$${grandTotal.toFixed(2)}</strong></td>
                </tr>
            </table>
            <br>
            <button id="buyBtn" onclick="showCheckout(${grandTotal})" style="padding:10px 20px;font-size:1em;">Buy Now</button>
        `;
    }
    cartDiv.innerHTML = html;
}

function removeFromCart(productId) {
    if (cart[productId]) {
        cart[productId]--;
        if (cart[productId] <= 0) {
            delete cart[productId];
        }
        updateCartCount();
        renderCart();
    }
}

function showCheckout(grandTotal) {
    let cartDiv = document.getElementById('cart-details');
    cartDiv.innerHTML = `
        <h3>Checkout</h3>
        <form id="checkoutForm" onsubmit="submitOrder(event)">
            <label>
                House Name:<br>
                <input type="text" id="houseName" required style="width:100%;">
            </label><br><br>
            <label>
                City:<br>
                <input type="text" id="city" required style="width:100%;">
            </label><br><br>
            <label>
                Pincode:<br>
                <input type="text" id="pincode" required pattern="\\d{6}" maxlength="6" style="width:100%;">
            </label><br><br>
            <label>
                Post Office:<br>
                <input type="text" id="postOffice" required style="width:100%;">
            </label><br><br>
            <label>
                Phone No.:<br>
                <input type="text" id="phoneNo" required pattern="\\d{10}" maxlength="10" style="width:100%;">
            </label><br><br>
            <label>
                Gmail ID:<br>
                <input type="email" id="gmailId" required style="width:100%;">
            </label><br><br>
            <label>
                Payment Method:<br>
                <select id="payment" required onchange="showPaymentDetails()">
                    <option value="">Select</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="UPI">UPI</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                </select>
            </label><br><br>
            <div id="card-details" style="display:none;">
                <label>
                    Card Number:<br>
                    <input type="text" id="cardNumber" maxlength="16" pattern="\\d{16}" style="width:100%;" required>
                </label><br><br>
                <label>
                    Expiry Date:<br>
                    <input type="text" id="expiry" placeholder="MM/YY" pattern="\\d{2}/\\d{2}" style="width:100%;" required>
                </label><br><br>
                <label>
                    CVV:<br>
                    <input type="password" id="cvv" maxlength="3" pattern="\\d{3}" style="width:100%;" required>
                </label><br><br>
                <label>
                    Name on Card:<br>
                    <input type="text" id="cardName" style="width:100%;" required>
                </label><br><br>
            </div>
            <div id="upi-details" style="display:none;">
                <label>
                    UPI ID:<br>
                    <input type="text" id="upiId" style="width:100%;" required>
                </label><br><br>
            </div>
            <strong>Total Amount: $${grandTotal.toFixed(2)}</strong><br><br>
            <button type="submit" style="padding:10px 20px;">Place Order</button>
            <button type="button" onclick="renderCart()" style="padding:10px 20px;margin-left:10px;">Cancel</button>
        </form>
    `;
}

function showPaymentDetails() {
    const payment = document.getElementById('payment').value;
    const cardDiv = document.getElementById('card-details');
    const upiDiv = document.getElementById('upi-details');
    if (payment === "Credit Card" || payment === "Debit Card") {
        cardDiv.style.display = "block";
        upiDiv.style.display = "none";
        Array.from(cardDiv.querySelectorAll('input')).forEach(input => input.required = true);
        Array.from(upiDiv.querySelectorAll('input')).forEach(input => input.required = false);
    } else if (payment === "UPI") {
        cardDiv.style.display = "none";
        upiDiv.style.display = "block";
        Array.from(cardDiv.querySelectorAll('input')).forEach(input => input.required = false);
        Array.from(upiDiv.querySelectorAll('input')).forEach(input => input.required = true);
    } else {
        cardDiv.style.display = "none";
        upiDiv.style.display = "none";
        Array.from(cardDiv.querySelectorAll('input')).forEach(input => input.required = false);
        Array.from(upiDiv.querySelectorAll('input')).forEach(input => input.required = false);
    }
}

function generateOrderNumber() {
    // Simple random 6-digit order number
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function submitOrder(event) {
    event.preventDefault();
    const houseName = document.getElementById('houseName').value.trim();
    const city = document.getElementById('city').value.trim();
    const pincode = document.getElementById('pincode').value.trim();
    const postOffice = document.getElementById('postOffice').value.trim();
    const phoneNo = document.getElementById('phoneNo').value.trim();
    const gmailId = document.getElementById('gmailId').value.trim();
    const payment = document.getElementById('payment').value;
    let paymentDetails = {};
    if (payment === "Credit Card" || payment === "Debit Card") {
        paymentDetails = {
            cardNumber: document.getElementById('cardNumber').value.trim(),
            expiry: document.getElementById('expiry').value.trim(),
            cvv: document.getElementById('cvv').value.trim(),
            cardName: document.getElementById('cardName').value.trim()
        };
        if (!paymentDetails.cardNumber || !paymentDetails.expiry || !paymentDetails.cvv || !paymentDetails.cardName) {
            alert('Please fill all card details.');
            return;
        }
    }
    if (payment === "UPI") {
        paymentDetails = {
            upiId: document.getElementById('upiId').value.trim()
        };
        if (!paymentDetails.upiId) {
            alert('Please enter your UPI ID.');
            return;
        }
    }
    if (!houseName || !city || !pincode || !postOffice || !phoneNo || !gmailId || !payment) {
        alert('Please fill all address, phone, gmail and payment details.');
        return;
    }
    // Generate order number
    const orderNo = generateOrderNumber();

    // Prepare cart items for invoice and backend
    const cartItems = Object.keys(cart).map(id => {
        const product = products.find(p => p.id == id);
        return {
            name: product.name,
            qty: cart[id],
            price: product.price,
            total: product.price * cart[id]
        };
    });

    // Save order info for tracking
    lastOrder = {
        orderNo,
        houseName,
        city,
        pincode,
        postOffice,
        phoneNo,
        gmailId,
        payment,
        paymentDetails,
        cartItems,
        status: "Order Placed",
        placedAt: new Date(),
        trackingStep: 0
    };
    orders[orderNo] = { ...lastOrder }; // Save in orders object

    // --- Send order to main system (backend) ---
    fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lastOrder)
    })
    .then(response => response.json())
    .then(data => {
        console.log('Order sent to main system:', data);
    })
    .catch(error => {
        console.error('Error sending order to main system:', error);
    });

    // --- Send order details to store owner's Gmail via backend ---
    fetch('http://localhost:3000/send-order-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            to: 'only.aswin00@gmail.com', // Store owner's Gmail
            subject: `New Order Received: ${orderNo}`,
            order: lastOrder
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Order email sent to store owner:', data);
    })
    .catch(error => {
        console.error('Error sending order email:', error);
    });
    // --------------------------------------------------

    // --- Save orders to localStorage ---
    localStorage.setItem('orders', JSON.stringify(orders));
    // -----------------------------------

    // --- Save order in a text file (for browser, trigger download) ---
    let invoice = `
Order Invoice
---------------------------
Order No: ${orderNo}
House Name: ${houseName}
City: ${city}
Pincode: ${pincode}
Post Office: ${postOffice}
Phone No.: ${phoneNo}
Gmail ID: ${gmailId}
Payment: ${payment}
Status: Order Placed
Placed At: ${lastOrder.placedAt.toLocaleString()}
---------------------------
Items:
${cartItems.map(item => `${item.name} x${item.qty} - $${item.price} = $${item.total}`).join('\n')}
---------------------------
Thank you for your order!
    `;
    const blob = new Blob([invoice], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Invoice_${orderNo}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    cart = {};
    updateCartCount();
    let cartDiv = document.getElementById('cart-details');
    cartDiv.innerHTML = `
        <h3>Order Placed!</h3>
        <p><strong>Your Order No:</strong> <span style="color:blue">${orderNo}</span></p>
        <p>
            <strong>Address:</strong><br>
            House Name: ${houseName}<br>
            City: ${city}<br>
            Pincode: ${pincode}<br>
            Post Office: ${postOffice}<br>
            Phone No.: ${phoneNo}<br>
            Gmail ID: ${gmailId}
        </p>
        <p>Payment Method: ${payment}</p>
        <button onclick="trackDelivery('${orderNo}')" style="padding:10px 20px;margin-top:10px;">Track Delivery</button>
        <hr>
        <h4>Track Any Order</h4>
        <input id="trackInput" placeholder="Enter Order No" style="padding:5px;">
        <button onclick="trackAnyOrder()" style="padding:5px 10px;">Track</button>
    `;
}

function trackDelivery(orderNo) {
    const order = orders[orderNo];
    if (!order) return;
    const steps = [
        "Order Placed",
        "Processing",
        "Shipped",
        "Out for Delivery",
        "Delivered"
    ];
    // Move to next step if not delivered (only if tracking from lastOrder)
    if (order === lastOrder && order.trackingStep < steps.length - 1) {
        order.trackingStep++;
        order.status = steps[order.trackingStep];
        // Save updated status to localStorage
        localStorage.setItem('orders', JSON.stringify(orders));
    }
    let cartDiv = document.getElementById('cart-details');
    cartDiv.innerHTML = `
        <h3>Track Delivery</h3>
        <p><strong>Order No:</strong> <span style="color:blue">${orderNo}</span></p>
        <p>Status: <strong>${order.status}</strong></p>
        <ol>
            ${steps.map((step, idx) =>
                `<li style="color:${idx <= order.trackingStep ? 'green' : '#888'}">${step}</li>`
            ).join('')}
        </ol>
        <button onclick="trackDelivery('${orderNo}')" style="padding:10px 20px;" ${order.trackingStep === steps.length - 1 ? 'disabled' : ''}>
            ${order.trackingStep === steps.length - 1 ? 'Delivered' : 'Next Step'}
        </button>
        <button onclick="renderProducts()" style="padding:10px 20px;margin-left:10px;">Back to Shop</button>
        <hr>
        <h4>Track Any Order</h4>
        <input id="trackInput" placeholder="Enter Order No" style="padding:5px;">
        <button onclick="trackAnyOrder()" style="padding:5px 10px;">Track</button>
    `;
}

function trackAnyOrder() {
    const orderNo = document.getElementById('trackInput').value.trim();
    if (!orderNo || !orders[orderNo]) {
        alert('Order not found!');
        return;
    }
    // Show tracking info but do not allow advancing steps for non-lastOrder
    const order = orders[orderNo];
    const steps = [
        "Order Placed",
        "Processing",
        "Shipped",
        "Out for Delivery",
        "Delivered"
    ];
    let cartDiv = document.getElementById('cart-details');
    cartDiv.innerHTML = `
        <h3>Track Delivery</h3>
        <p><strong>Order No:</strong> <span style="color:blue">${orderNo}</span></p>
        <p>Status: <strong>${order.status}</strong></p>
        <ol>
            ${steps.map((step, idx) =>
                `<li style="color:${idx <= order.trackingStep ? 'green' : '#888'}">${step}</li>`
            ).join('')}
        </ol>
        <button onclick="renderProducts()" style="padding:10px 20px;">Back to Shop</button>
        <hr>
        <h4>Track Any Order</h4>
        <input id="trackInput" placeholder="Enter Order No" style="padding:5px;">
        <button onclick="trackAnyOrder()" style="padding:5px 10px;">Track</button>
    `;
}

function trackAnyOrderMain() {
    const orderNo = document.getElementById('trackInputMain').value.trim();
    if (!orderNo || !orders[orderNo]) {
        alert('Order not found!');
        return;
    }
    // Show tracking info but do not allow advancing steps for non-lastOrder
    const order = orders[orderNo];
    const steps = [
        "Order Placed",
        "Processing",
        "Shipped",
        "Out for Delivery",
        "Delivered"
    ];
    let cartDiv = document.getElementById('cart-details');
    if (!cartDiv) {
        cartDiv = document.createElement('div');
        cartDiv.id = 'cart-details';
        document.body.appendChild(cartDiv);
    }
    cartDiv.innerHTML = `
        <h3>Track Delivery</h3>
        <p><strong>Order No:</strong> <span style="color:blue">${orderNo}</span></p>
        <p>Status: <strong>${order.status}</strong></p>
        <ol>
            ${steps.map((step, idx) =>
                `<li style="color:${idx <= order.trackingStep ? 'green' : '#888'}">${step}</li>`
            ).join('')}
        </ol>
        <button onclick="renderProducts()" style="padding:10px 20px;">Back to Shop</button>
    `;
}