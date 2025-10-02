const adsContainer = document.getElementById("adsContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const loader = document.getElementById("loader");

// Modal elements
const modal = document.getElementById("productModal");
const closeBtn = document.querySelector(".closeBtn");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");
const modalCategory = document.getElementById("modalCategory");
const modalBrand = document.getElementById("modalBrand");

let products = [];

// Fetch products from DummyJSON API
async function fetchProducts() {
  try {
    loader.style.display = "block";
    adsContainer.innerHTML = "";

    let res = await fetch("https://dummyjson.com/products?limit=30");
    let data = await res.json();
    products = data.products;

    // Fetch categories for dropdown
    let catRes = await fetch("https://dummyjson.com/products/categories");
    let categories = await catRes.json();
    populateCategories(categories);

    displayAds(products);
  } catch (error) {
    console.error("Error fetching products:", error);
  } finally {
    loader.style.display = "none";
  }
}

// Populate category dropdown
function populateCategories(categories) {
  categories.forEach(cat => {
    let option = document.createElement("option");
    option.value = cat;
    option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    categoryFilter.appendChild(option);
  });
}

// Display ads
function displayAds(productList) {
  adsContainer.innerHTML = "";

  if (productList.length === 0) {
    adsContainer.innerHTML = "<p style='text-align:center; color:gray;'>No Ads Found</p>";
    return;
  }

  productList.forEach(product => {
    let card = document.createElement("div");
    card.className = "ad-card";

    // Always use images[0] → fast loading
    let imgUrl = (product.images && product.images.length > 0) 
                  ? product.images[0] 
                  : "https://via.placeholder.com/250x180?text=No+Image";

    card.innerHTML = `
      <img src="${imgUrl}" alt="${product.title}" loading="lazy">
      <h3>${product.title}</h3>
      <p><b>Rs ${product.price}</b></p>
      <p>${product.description.slice(0, 50)}...</p>
      <small>Category: ${product.category}</small>
    `;

    // Click event -> open modal
    card.addEventListener("click", () => {
      modal.style.display = "flex";
      modalImage.src = imgUrl;
      modalTitle.textContent = product.title;
      modalDesc.textContent = product.description;
      modalPrice.textContent = "Rs " + product.price;
      modalCategory.textContent = "Category: " + product.category;
      modalBrand.textContent = "Brand: " + (product.brand || "OLX User");
    });

    adsContainer.appendChild(card);
  });
}

// Search & Filter logic
function filterAds() {
  let searchVal = searchInput.value.toLowerCase();
  let selectedCat = categoryFilter.value;

  let filtered = products.filter(p => {
    let matchesSearch =
      p.title.toLowerCase().includes(searchVal) ||
      p.brand?.toLowerCase().includes(searchVal);
    let matchesCategory = selectedCat ? p.category === selectedCat : true;
    return matchesSearch && matchesCategory;
  });

  displayAds(filtered);
}

// Event listeners
searchInput.addEventListener("input", filterAds);
categoryFilter.addEventListener("change", filterAds);

// Modal close
closeBtn.addEventListener("click", () => modal.style.display = "none");
window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

// Init
fetchProducts();
