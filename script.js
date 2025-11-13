/* ===========================
   Rajput Krushi Seva Kendra
   Client-side interactions:
   - Mobile nav toggle
   - Theme (dark/light) toggle with localStorage
   - Product rendering (data-driven)
   - Search/filter products
   - Simple cart (add/remove, qty, total)
   - Contact form validation (client-side only)
   =========================== */

/* ---------- Helpers ---------- */
const qs = (sel, scope = document) => scope.querySelector(sel);
const qsa = (sel, scope = document) => scope.querySelectorAll(sel);

/* ---------- Theme toggle ---------- */
(function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  const toggleBtn = qs("#themeToggle");
  const updateIcon = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    toggleBtn.textContent = isDark ? "☀️" : "🌙";
    toggleBtn.setAttribute("aria-label", isDark ? "Toggle light mode" : "Toggle dark mode");
  };
  updateIcon();

  toggleBtn.addEventListener("click", () => {
    const now = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", now);
    localStorage.setItem("theme", now);
    updateIcon();
  });
})();

/* ---------- Mobile nav ---------- */
(function initMobileNav() {
  const toggle = qs(".nav-toggle");
  const list = qs(".nav-list");
  toggle.addEventListener("click", () => {
    const open = list.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // Close nav on link click (mobile convenience)
  qsa(".nav-link").forEach(link => {
    link.addEventListener("click", () => list.classList.remove("open"));
  });
})();

/* ---------- Product data ---------- */
/* Note: Images use Unsplash placeholders; replace with actual product images as needed. */
const PRODUCTS = [
  {
    id: "urea-50kg",
    name: "Urea Fertilizer",
    desc: "Nitrogen-rich fertilizer for robust vegetative growth.",
    price: 950,
    unit: "50kg bag",
    img: "Urea.png",
    category: "Fertilizers"
  },
  {
    id: "dap-50kg",
    name: "DAP Fertilizer",
    desc: "Di-Ammonium Phosphate for strong root development.",
    price: 1550,
    unit: "50kg bag",
    img: "DAP.png",
    category: "Fertilizers"
  },
  {
    id: "npk-20-20-20",
    name: "NPK 20-20-20",
    desc: "Balanced nutrients for overall plant health.",
    price: 1200,
    unit: "50kg bag",
    img: "NPK-20-20-20.png",
    category: "Fertilizers"
  },
  {
    id: "organic-manure",
    name: "Organic Manure",
    desc: "Improves soil structure and microbial activity.",
    price: 500,
    unit: "50kg bag",
    img: "Organic-Manure.png",
    category: "Fertilizers"
  },
  {
    id: "pesticide-general",
    name: "Pesticide (Broad-spectrum)",
    desc: "Controls common pests and insects effectively.",
    price: 380,
    unit: "1L bottle",
    img: "Pesticide.png",
    category: "Pesticides & Insecticides"
  },
  {
    id: "insecticide-neem",
    name: "Neem-based Insecticide",
    desc: "Natural pest deterrent, safe and eco-friendly.",
    price: 420,
    unit: "1L bottle",
    img: "Neem-based.png",
    category: "Pesticides & Insecticides"
  },
  {
    id: "seed-wheat",
    name: "Wheat Seeds",
    desc: "High-germination wheat variety for excellent yield.",
    price: 750,
    unit: "20kg bag",
    img: "Wheat-seeds.png",
    category: "Seeds"
  },
  {
    id: "seed-cotton",
    name: "Cotton Seeds",
    desc: "Region-suitable hybrid seeds with pest resistance.",
    price: 1200,
    unit: "5kg pack",
    img: "Cotton-seeds.png",
    category: "Seeds"
  },
  {
    id: "seed-soybean",
    name: "Soybean Seeds",
    desc: "High oil-content variety for better profitability.",
    price: 680,
    unit: "15kg bag",
    img: "Soyabean-seeds.png",
    category: "Seeds"
  },
  {
    id: "tool-sprayer",
    name: "Knapsack Sprayer",
    desc: "Durable 16L sprayer for easy field application.",
    price: 1850,
    unit: "Unit",
    img: "Knapsack-Sprayer.png",
    category: "Farm Tools"
  },
  {
    id: "tool-shovel",
    name: "Steel Shovel",
    desc: "Sturdy shovel for digging and field work.",
    price: 540, 
    unit: "Unit",
    img: "Steel-shovel.png",
    category: "Farm Tools"
  },
  {
    id: "tool-irrigation-pipe",
    name: "Irrigation Pipe (Drip)",
    desc: "High-quality drip pipe for water efficiency.",
    price: 24,
    unit: "per meter",
    img: "Irigation-Pype.png",
    category: "Farm Tools"
  }
];

/* ---------- Render products ---------- */
const productGrid = qs("#productGrid");

function renderProducts(list = PRODUCTS) {
  productGrid.innerHTML = "";
  if (!list.length) {
    productGrid.innerHTML = `<p class="muted">No products found. Try another search.</p>`;
    return;
  }

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card product-card";

    card.innerHTML = `
      <div class="product-media">
        <img src="${p.img}" alt="${p.name}">
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
      </div>
      <div class="product-meta">
        <span class="price">₹${p.price} <span class="muted">/ ${p.unit}</span></span>
        <div class="actions">
          <button class="btn btn-outline" data-id="${p.id}" data-action="add">Add to Cart</button>
          <button class="btn btn-primary" data-id="${p.id}" data-action="buy">Buy Now</button>
        </div>
      </div>
    `;

    productGrid.appendChild(card);
  });

  // Apply reveal to newly rendered cards
  if (window.__applyRevealToProducts) {
    window.__applyRevealToProducts();
  }
  document.dispatchEvent(new CustomEvent("products:rendered"));
}

renderProducts();

/* ---------- Search ---------- */
const searchInput = qs("#productSearch");
const searchBtn = qs("#searchBtn");

function doSearch() {
  const q = (searchInput.value || "").toLowerCase().trim();
  if (!q) { renderProducts(PRODUCTS); return; }

  const filtered = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.desc.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  );
  renderProducts(filtered);
}

searchBtn.addEventListener("click", doSearch);
searchInput.addEventListener("keydown", (e) => { if (e.key === "Enter") doSearch(); });

/* ---------- Cart ---------- */
let CART = []; // { id, name, price, qty, img }

const cartBtn = qs("#cartBtn");
const cartDrawer = qs("#cartDrawer");
const backdrop = qs("#backdrop");
const closeCart = qs("#closeCart");
const cartItemsEl = qs("#cartItems");
const cartCountEl = qs("#cartCount");
const cartTotalEl = qs("#cartTotal");
const checkoutBtn = qs("#checkoutBtn");

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
}
function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
}

cartBtn.addEventListener("click", openCart);
closeCart.addEventListener("click", closeCartDrawer);
backdrop.addEventListener("click", closeCartDrawer);

/* Add to cart / Buy actions from product grid */
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");

  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;

  addToCart(product);
  if (action === "buy") openCart(); // open cart immediately on Buy Now
});

/* Cart CRUD */
function addToCart(product) {
  const idx = CART.findIndex(item => item.id === product.id);
  if (idx > -1) {
    CART[idx].qty += 1;
  } else {
    CART.push({ id: product.id, name: product.name, price: product.price, qty: 1, img: product.img });
  }
  updateCartUI();
}

function removeFromCart(id) {
  CART = CART.filter(item => item.id !== id);
  updateCartUI();
}

function changeQty(id, delta) {
  const item = CART.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  updateCartUI();
}

function updateCartUI() {
  cartItemsEl.innerHTML = "";
  if (!CART.length) {
    cartItemsEl.innerHTML = `<p class="muted">Your cart is empty.</p>`;
  } else {
    CART.forEach(item => {
      const el = document.createElement("div");
      el.className = "cart-item";
      el.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div>
          <h4>${item.name}</h4>
          <p class="muted">₹${item.price} each</p>
          <div class="qty">
            <button aria-label="Decrease quantity" data-id="${item.id}" data-action="dec">−</button>
            <span>${item.qty}</span>
            <button aria-label="Increase quantity" data-id="${item.id}" data-action="inc">+</button>
          </div>
        </div>
        <div>
          <strong>₹${item.price * item.qty}</strong><br>
          <button class="btn btn-outline" style="margin-top:6px" data-id="${item.id}" data-action="remove">Remove</button>
        </div>
      `;
      cartItemsEl.appendChild(el);
    });
  }

  const total = CART.reduce((sum, i) => sum + i.price * i.qty, 0);
  cartTotalEl.textContent = `₹${total}`;
  const count = CART.reduce((sum, i) => sum + i.qty, 0);
  cartCountEl.textContent = count;
}

/* Cart item event delegation */
cartItemsEl.addEventListener("click", (e) => {
  const target = e.target;
  const id = target.getAttribute("data-id");
  const action = target.getAttribute("data-action");
  if (!id || !action) return;

  if (action === "inc") changeQty(id, +1);
  else if (action === "dec") changeQty(id, -1);
  else if (action === "remove") removeFromCart(id);
});

/* Checkout (demo-only) */
checkoutBtn.addEventListener("click", () => {
  if (!CART.length) { alert("Your cart is empty."); return; }
  alert("Thank you! This is a demo checkout. Replace with real payment flow.");
});

/* ---------- Contact form (client-side) ---------- */
const contactForm = qs("#contactForm");
const formStatus = qs("#formStatus");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = qs("#name").value.trim();
  const phone = qs("#phone").value.trim();
  const message = qs("#message").value.trim();

  // Basic validation
  if (!name || !phone || !message) {
    formStatus.textContent = "Please fill out all fields.";
    formStatus.style.color = "crimson";
    return;
  }
  if (!/^\+?\d{10,13}$/.test(phone.replace(/\s+/g, ""))) {
    formStatus.textContent = "Please enter a valid phone number.";
    formStatus.style.color = "crimson";
    return;
  }

  // Demo success
  formStatus.textContent = "Thanks! We’ll get back to you soon.";
  formStatus.style.color = "green";
  contactForm.reset();
});
/* Extra click effects */

// Ripple effect on buttons
document.querySelectorAll(".btn").forEach(btn => {
  btn.addEventListener("click", function(e) {
    const circle = document.createElement("span");
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    circle.style.width = circle.style.height = size + "px";
    circle.style.left = e.clientX - rect.left - size/2 + "px";
    circle.style.top = e.clientY - rect.top - size/2 + "px";
    circle.classList.add("ripple");
    this.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
  });
});

// Highlight product card on click
document.querySelectorAll(".product-card").forEach(card => {
  card.addEventListener("click", () => {
    card.classList.add("selected");
    setTimeout(() => card.classList.remove("selected"), 800);
  });
});
const accentSelect = document.getElementById("themeAccent");
accentSelect.addEventListener("change", e => {
  document.documentElement.setAttribute("data-accent", e.target.value);
});
let currentIndex = 0;
const testimonials = document.querySelectorAll("#testimonialCarousel .testimonial-card");
function showTestimonial(i) {
  testimonials.forEach((t, idx) => t.style.display = idx === i ? "block" : "none");
}
setInterval(() => {
  currentIndex = (currentIndex + 1) % testimonials.length;
  showTestimonial(currentIndex);
}, 4000);
showTestimonial(0);
function flyToCart(imgEl) {
  const cartIcon = document.getElementById("cartBtn");
  const clone = imgEl.cloneNode(true);
  const rect = imgEl.getBoundingClientRect();
  clone.style.position = "fixed";
  clone.style.left = rect.left + "px";
  clone.style.top = rect.top + "px";
  clone.style.width = rect.width + "px";
  clone.style.height = rect.height + "px";
  clone.style.transition = "all 0.8s ease-in-out";
  document.body.appendChild(clone);

  const cartRect = cartIcon.getBoundingClientRect();
  setTimeout(() => {
    clone.style.left = cartRect.left + "px";
    clone.style.top = cartRect.top + "px";
    clone.style.width = "20px";
    clone.style.height = "20px";
    clone.style.opacity = "0.5";
  }, 50);

  setTimeout(() => clone.remove(), 900);
}

// Hook into product add
productGrid.addEventListener("click", e => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const card = btn.closest(".product-card");
  const img = card.querySelector("img");
  flyToCart(img);
});
document.querySelectorAll("#tips .card").forEach(card => {
  card.addEventListener("click", () => card.classList.toggle("flipped"));
});

/* ---------- Smooth scroll for nav links (with header offset) ---------- */
(function initSmoothScroll() {
  const header = document.querySelector(".site-header");
  const headerOffset = () => (header ? header.offsetHeight : 0);
  document.querySelectorAll('a.nav-link[href^="#"]').forEach(link => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.pageYOffset - headerOffset() - 8;
      window.scrollTo({ top: y, behavior: "smooth" });
    });
  });
})();

/* ---------- Scroll reveal (About, Products) ---------- */
(function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  const tagForReveal = (elements) => {
    elements.forEach((el, idx) => {
      el.classList.add("reveal");
      // Stagger animation via inline delay
      el.style.transitionDelay = (idx * 60) + "ms";
      observer.observe(el);
    });
  };

  // About section elements
  const aboutSection = document.getElementById("about");
  if (aboutSection) {
    const aboutChildren = Array.from(aboutSection.querySelectorAll(".container > * , .about-card, .about-card > *"));
    tagForReveal(aboutChildren);
  }

  // Products section elements (will also hook into re-render below)
  const productsSection = document.getElementById("products");
  if (productsSection) {
    const headerBits = Array.from(productsSection.querySelectorAll(".section-header, .section-header > *"));
    tagForReveal(headerBits);
  }

  // Hook into product rendering to apply reveal + stagger
  const applyRevealToProducts = () => {
    const cards = document.querySelectorAll("#productGrid .product-card");
    tagForReveal(Array.from(cards));
  };

  // After initial render
  document.addEventListener("products:rendered", applyRevealToProducts);
  // If products already rendered before this script, apply immediately
  if (document.getElementById("productGrid")?.children.length) {
    applyRevealToProducts();
  }

  // Expose helper for re-use
  window.__applyRevealToProducts = applyRevealToProducts;
})();

/* ---------- Local Weather (Open-Meteo, no API key) ---------- */
(function initWeather() {
  const weatherBox = document.getElementById("weatherBox");
  if (!weatherBox) return;

  const setStatus = (msg) => { weatherBox.innerHTML = `<p class="muted">${msg}</p>`; };

  // Map Open-Meteo WMO weather codes to icon + label
  const codeToInfo = (code) => {
    const map = {
      0: { icon: "☀️", label: "Clear sky" },
      1: { icon: "🌤️", label: "Mainly clear" },
      2: { icon: "⛅", label: "Partly cloudy" },
      3: { icon: "☁️", label: "Overcast" },
      45: { icon: "🌫️", label: "Fog" },
      48: { icon: "🌫️", label: "Depositing rime fog" },
      51: { icon: "🌦️", label: "Light drizzle" },
      53: { icon: "🌦️", label: "Moderate drizzle" },
      55: { icon: "🌧️", label: "Dense drizzle" },
      56: { icon: "🌦️", label: "Light freezing drizzle" },
      57: { icon: "🌧️", label: "Dense freezing drizzle" },
      61: { icon: "🌦️", label: "Slight rain" },
      63: { icon: "🌧️", label: "Moderate rain" },
      65: { icon: "🌧️", label: "Heavy rain" },
      66: { icon: "🌧️", label: "Light freezing rain" },
      67: { icon: "🌧️", label: "Heavy freezing rain" },
      71: { icon: "🌨️", label: "Slight snow" },
      73: { icon: "🌨️", label: "Moderate snow" },
      75: { icon: "❄️", label: "Heavy snow" },
      77: { icon: "❄️", label: "Snow grains" },
      80: { icon: "🌦️", label: "Slight rain showers" },
      81: { icon: "🌧️", label: "Moderate rain showers" },
      82: { icon: "⛈️", label: "Violent rain showers" },
      85: { icon: "🌨️", label: "Slight snow showers" },
      86: { icon: "❄️", label: "Heavy snow showers" },
      95: { icon: "⛈️", label: "Thunderstorm" },
      96: { icon: "⛈️", label: "Thunderstorm with slight hail" },
      99: { icon: "⛈️", label: "Thunderstorm with heavy hail" }
    };
    return map[code] || { icon: "🌡️", label: "Weather" };
  };

  const render = (data) => {
    const c = data.current;
    const info = codeToInfo(c.weather_code);
    const rows = [
      `<div class="weather-main">${info.icon} ${info.label}</div>`,
      `<div class="weather-temps"><strong>${c.temperature_2m}°C</strong> <span class="muted">(Feels like ${c.apparent_temperature}°C)</span></div>`,
      `<div class="weather-meta">💧 ${c.relative_humidity_2m}%  ·  💨 ${c.wind_speed_10m} km/h  ·  🌧️ ${c.precipitation} mm</div>`
    ].join("");

    weatherBox.innerHTML = `<div class="weather-wrap">${rows}</div>`;
  };

  async function fetchWeather(lat, lon) {
    try {
      setStatus("Fetching current weather...");
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,wind_speed_10m,weather_code`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Network error");
      const json = await res.json();
      if (!json.current) throw new Error("Invalid response");
      render(json);
    } catch (err) {
      setStatus("Unable to load weather right now.");
    }
  }

  function withGeolocation() {
    if (!("geolocation" in navigator)) return false;
    setStatus("Detecting your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        fetchWeather(latitude, longitude);
      },
      () => {
        // Fallback: Chhatrapati Sambhajinagar approximate coords
        fetchWeather(19.88, 75.34);
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 8000 }
    );
    return true;
  }

  // Try geolocation first; if not available, use fallback
  if (!withGeolocation()) {
    fetchWeather(19.88, 75.34);
  }
})();