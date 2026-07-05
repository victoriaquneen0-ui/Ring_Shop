// ==========================================================================
// MOCK PRODUCT DATA
// ==========================================================================
const products = [
  {
    id: 1,
    name: "Soft Pearl Ring",
    category: "Minimal Rings",
    price: 290,
    image: "assets/ring_pearl.png",
    tag: "ยอดนิยม 🌟",
    desc: "แหวนทองเคประดับมุกน้ำจืดแท้ ขนาดมินิมอล ดีไซน์น่ารักเรียบง่าย เหมาะสำหรับสวมใส่ในทุกวัน"
  },
  {
    id: 2,
    name: "Classic Wedding Band",
    category: "Couple Rings",
    price: 1290,
    image: "assets/ring_couple.png",
    tag: "แนะนำ 💍",
    desc: "แหวนคู่ดีไซน์พรีเมียมผลิตจากแพลทินัมขัดเงาเรียบหรู ปราณีต พร้อมสลักความทรงจำดีๆ ด้านในวงแหวน"
  },
  {
    id: 3,
    name: "Crystal Flower Ring",
    category: "Fashion Rings",
    price: 490,
    image: "assets/ring_fashion.png",
    tag: "คอลเลกชันใหม่ ✨",
    desc: "แหวนรูปดอกไม้ประดับด้วยคริสตัลระยิบระยับสวยงาม ช่วยขับผิวและเติมความหวานให้กับลุคของคุณ"
  },
  {
    id: 4,
    name: "Silver Helix Ring",
    category: "Silver Collection",
    price: 390,
    image: "assets/ring_silver.png",
    tag: "เงินแท้ 92.5% ⭐",
    desc: "แหวนเงินแท้ดีไซน์เกลียวคลื่นมินิมอล มีมิติ ผิวสัมผัสแบบเงา ไม่ลอกไม่ดำ สวมใส่ง่ายเข้าได้ทุกชุด"
  }
];

// Shopping Cart State
let cart = [];

// ==========================================================================
// DOM ELEMENTS
// ==========================================================================
const productsGrid = document.getElementById("products-grid");
const categoryPillsContainer = document.getElementById("category-pills");
const cartCount = document.getElementById("cart-count");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartItemsContainer = document.getElementById("cart-items-container");
const cartTotalVal = document.getElementById("cart-total-val");
const cartToggleBtn = document.getElementById("cart-toggle-btn");
const cartCloseBtn = document.getElementById("cart-close-btn");
const checkoutBtn = document.getElementById("checkout-btn");
const header = document.getElementById("header");
const mobileToggle = document.getElementById("mobile-toggle");
const navMenu = document.getElementById("nav-menu");
const themeToggleBtn = document.getElementById("theme-toggle-btn");

// ==========================================================================
// APP INITIALIZATION
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  // Load saved theme
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggleBtn.querySelector("i").className = "fa-solid fa-sun";
  }
  
  renderProducts(products);
  setupEventListeners();
  updateCartUI();
});

// ==========================================================================
// RENDER PRODUCTS
// ==========================================================================
function renderProducts(productsToRender) {
  productsGrid.innerHTML = "";
  
  if (productsToRender.length === 0) {
    productsGrid.innerHTML = `<p class="cart-empty" style="grid-column: 1/-1; padding: 40px 0;">ไม่พบสินค้าในหมวดหมู่นี้</p>`;
    return;
  }

  productsToRender.forEach((product, index) => {
    const card = document.createElement("div");
    card.className = "product-card fade-in";
    card.style.animationDelay = `${index * 0.1}s`;
    
    card.innerHTML = `
      <div class="product-img-container">
        <span class="product-tag">${product.tag}</span>
        <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy">
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.desc}</p>
        <div class="product-footer">
          <span class="product-price">${product.price.toLocaleString()}฿</span>
          <button class="add-to-cart-btn" onclick="addToCart(${product.id})" aria-label="เพิ่มลงตะกร้า">
            <i class="fa-solid fa-cart-plus"></i>
          </button>
        </div>
      </div>
    `;
    
    productsGrid.appendChild(card);
  });
}

// ==========================================================================
// CATEGORY FILTERING LOGIC
// ==========================================================================
window.filterProducts = function(category, buttonElement) {
  // Update active pill styling
  const pills = categoryPillsContainer.querySelectorAll(".category-pill");
  pills.forEach(pill => pill.classList.remove("active"));
  buttonElement.classList.add("active");
  
  // Filter products
  if (category === "all") {
    renderProducts(products);
  } else {
    const filtered = products.filter(p => p.category === category);
    renderProducts(filtered);
  }
};

// Helper for navigation-based category filter links
window.filterCategory = function(categoryName, eventElement) {
  // Find the category pill that corresponds to categoryName
  const pills = categoryPillsContainer.querySelectorAll(".category-pill");
  pills.forEach(pill => {
    if (pill.innerText.includes(categoryName)) {
      filterProducts(categoryName, pill);
    }
  });
};

// ==========================================================================
// SHOPPING CART LOGIC
// ==========================================================================
window.addToCart = function(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  updateCartUI();
  openCart();
};

function updateCartUI() {
  // 1. Update Cart Badge Count
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalItems;
  if (totalItems > 0) {
    cartCount.style.display = "flex";
  } else {
    cartCount.style.display = "none";
  }

  // 2. Render Cart Items inside Drawer
  cartItemsContainer.innerHTML = "";
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <p>ตะกร้าสินค้าของคุณยังว่างเปล่า</p>
        <a href="#products" class="btn btn-primary" onclick="closeCart()" style="padding: 10px 24px; font-size: 0.85rem; margin-top: 10px;">ช้อปสินค้าชิ้นแรก</a>
      </div>
    `;
    cartTotalVal.textContent = "0฿";
    return;
  }

  let subtotal = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    const itemDiv = document.createElement("div");
    itemDiv.className = "cart-item";
    itemDiv.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item-img">
      <div class="cart-item-details">
        <span class="cart-item-title">${item.name}</span>
        <span class="cart-item-category">${item.category}</span>
        <div class="cart-item-controls">
          <div class="qty-selector">
            <button class="qty-btn" onclick="updateQty(${item.id}, -1)" aria-label="ลดจำนวน"><i class="fa-solid fa-minus"></i></button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQty(${item.id}, 1)" aria-label="เพิ่มจำนวน"><i class="fa-solid fa-plus"></i></button>
          </div>
          <span class="cart-item-price">${itemTotal.toLocaleString()}฿</span>
          <button class="cart-item-remove" onclick="removeFromCart(${item.id})" aria-label="ลบสินค้า"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      </div>
    `;
    cartItemsContainer.appendChild(itemDiv);
  });

  cartTotalVal.textContent = `${subtotal.toLocaleString()}฿`;
}

window.updateQty = function(productId, change) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    updateCartUI();
  }
};

window.removeFromCart = function(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartUI();
};

// Drawer Open/Close toggle
function openCart() {
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
  document.body.style.overflow = "hidden"; // Prevent scrolling behind drawer
}

function closeCart() {
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
  document.body.style.overflow = "auto";
}

window.closeCart = closeCart;

// ==========================================================================
// SCROLL & UI INTERACTION
// ==========================================================================
function setupEventListeners() {
  // Theme Toggle (Dark / Light Mode)
  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    
    // Change icon
    const icon = themeToggleBtn.querySelector("i");
    if (isDark) {
      icon.className = "fa-solid fa-sun";
    } else {
      icon.className = "fa-solid fa-moon";
    }
  });

  // Sticky header on scroll
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  // Open/Close Cart events
  cartToggleBtn.addEventListener("click", openCart);
  cartCloseBtn.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);

  // Mobile menu toggle
  mobileToggle.addEventListener("click", () => {
    navMenu.style.display = navMenu.style.display === "flex" ? "none" : "flex";
    if (navMenu.style.display === "flex") {
      navMenu.style.flexDirection = "column";
      navMenu.style.position = "absolute";
      navMenu.style.top = "80px";
      navMenu.style.left = "0";
      navMenu.style.width = "100%";
      navMenu.style.backgroundColor = "var(--color-white)";
      navMenu.style.padding = "24px";
      navMenu.style.boxShadow = "var(--shadow-md)";
      navMenu.style.gap = "16px";
    }
  });

  // Close mobile menu on clicking any link
  const navLinks = navMenu.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      // Manage active states
      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      // Hide mobile nav
      if (window.innerWidth <= 768) {
        navMenu.style.display = "none";
      }
    });
  });

  // Checkout Alert Simulation
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    alert("✨ ขอบคุณสำหรับการจำลองการสั่งซื้อ! ฟังก์ชันการชำระเงินสามารถเชื่อมต่อกับระบบ Gateway ของท่านในลำดับถัดไป");
    cart = [];
    updateCartUI();
    closeCart();
  });
}
