// LocalStorage Key
const SALES_KEY = "sales";
const PASSWORD_KEY = "password";

// Price list for small jobs
const PRICES = {
  "Photocopy (B/W)": 1.00,
  "Photocopy (Color)": 1.50,
  "Printing (B/W)": 1.50,
  "Printing (Color)": 2.00,
  "Lamination A4": 5.00,
  "Lamination A3": 10.00,
  "Envlope DL": 2.00,
  "Art Paper (B/W)": 2.00,
  "Art Paper (Color)": 2.50,
  "DTF (A3)": 11.00,
  "DTF (A4)": 5.50,
};

// Large format prices per sq.ft
const LARGE_PRICES = {
  "One-way Vision": 7,
  "Stiker" : 2.8,
  "Banner": 3,
  "Transparent sav": 5,
  "Reflective sav": 7,
};


// Save function
function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

// DOM Elements
const saleForm = document.getElementById("saleForm");
const largeForm = document.getElementById("largeForm");
const previewPrice = document.getElementById("previewPrice");
const salesBody = document.getElementById("salesBody");
const exportBtn = document.getElementById("exportPDF");
const totalItemsEl = document.getElementById("totalItems");
const totalRevenueEl = document.getElementById("totalRevenue");

// ===== REGULAR SALE =====
saleForm.addEventListener("submit", e => {
  e.preventDefault();
  const product = document.getElementById("product").value;
  const qty = parseInt(document.getElementById("quantity").value);

  if (!product || qty < 1) return;

  const price = PRICES[product];
  const total = price * qty;

  const sale = {
    id: Date.now(),
    product,
    details: `Quantity: ${qty}`,
    price,
    total,
    date: new Date().toLocaleString()
  };

  sales.push(sale);
  saveSales();
  renderSales();
  saleForm.reset();
});

// ===== LARGE FORMAT SALE =====
largeForm.addEventListener("submit", e => {
  e.preventDefault();
  const product = document.getElementById("largeProduct").value;
  const material = document.getElementById("material").value;
  const width = parseFloat(document.getElementById("width").value);
  const height = parseFloat(document.getElementById("height").value);

  if (!product || !material || width <= 0 || height <= 0) return;

  const area = width * height;
  const unitPrice = LARGE_PRICES[product];
  const total = area * unitPrice;

  const sale = {
    id: Date.now(),
    product,
    details: `${width}ft × ${height}ft = ${area.toFixed(2)} sq.ft (${material})`,
    price: unitPrice,
    total,
    date: new Date().toLocaleString()
  };

  sales.push(sale);
  saveSales();
  renderSales();
  largeForm.reset();
  previewPrice.textContent = "";
});

// ===== PREVIEW PRICE =====
["largeProduct", "width", "height"].forEach(id => {
  document.getElementById(id).addEventListener("input", () => {
    const product = document.getElementById("largeProduct").value;
    const width = parseFloat(document.getElementById("width").value);
    const height = parseFloat(document.getElementById("height").value);

    if (product && width > 0 && height > 0) {
      const area = width * height;
      const unitPrice = LARGE_PRICES[product];
      const total = area * unitPrice;
      previewPrice.textContent = `Estimated Price: $${total.toFixed(2)} (${area.toFixed(2)} sq.ft)`;
    } else {
      previewPrice.textContent = "";
    }
  });
});

// Load sales + password
let sales = JSON.parse(localStorage.getItem(SALES_KEY)) || [];
let password = localStorage.getItem(PASSWORD_KEY) || "";

// Save functions
function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}
function loadPassword() {
  password = localStorage.getItem(PASSWORD_KEY) || "";
}

// ===== CONFIG =====
const ADMIN_PASSWORD = "1234"; // <-- change this password

// ... existing code ...

// ===== DISPLAY SALES =====
function renderSales() {
  salesBody.innerHTML = "";
  if (sales.length === 0) {
    salesBody.innerHTML = `<tr><td colspan="6">No sales recorded yet.</td></tr>`;
    updateSummary();
    return;
  }

  sales.forEach((s, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${s.product}</td>
      <td>${s.details}</td>
      <td>${s.price.toFixed(2)}</td>
      <td>${s.total.toFixed(2)}</td>
      <td>${s.date}</td>
      <td><button class="btn btn-danger" onclick="deleteSale(${index})">🗑️ Delete</button></td>
    `;
    salesBody.appendChild(row);
  });

  updateSummary();
}

// ===== DELETE SALE =====
function deleteSale(index) {
  const password = prompt("Enter admin password to delete this record:");
  if (password === ADMIN_PASSWORD) {
    sales.splice(index, 1);
    saveSales();
    renderSales();
    alert("Sale deleted successfully ✅");
  } else {
    alert("❌ Incorrect password. Deletion canceled.");
  }
}


// ===== UPDATE SUMMARY =====
function updateSummary() {
  const totalItems = sales.length;
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);

  totalItemsEl.textContent = totalItems;
  totalRevenueEl.textContent = totalRevenue.toFixed(2);
}

// ===== EXPORT TO PDF =====
exportBtn.addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.text("Printing Shop Sales Record", 14, 15);

  const tableData = sales.map(s => [
    s.product,
    s.details,
    s.price.toFixed(2),
    s.total.toFixed(2),
    s.date
  ]);

  doc.autoTable({
    head: [["Product", "Details", "Unit Price ($)", "Total ($)", "Date"]],
    body: tableData,
    startY: 25
  });

  doc.save("sales_record.pdf");
});

// Initialize
renderSales();




// Save functions
function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}
function loadPassword() {
  password = localStorage.getItem(PASSWORD_KEY) || "";
}

// ===== DELETE SALE =====
function deleteSale(id) {
  loadPassword(); // refresh in case updated on account page
  if (!password) {
    alert("⚠️ No password set. Please set one in Account Settings first.");
    return;
  }
  const inputPw = prompt("Enter password to delete this sale:");
  if (inputPw === password) {
    sales = sales.filter(s => s.id !== id);
    saveSales();
    renderSales();
    alert("🗑️ Sale deleted successfully!");
  } else {
    alert("❌ Incorrect password. Deletion cancelled.");
  }
}

// ===== DISPLAY SALES =====
function renderSales() {
  salesBody.innerHTML = "";
  if (sales.length === 0) {
    salesBody.innerHTML = `<tr><td colspan="6">No sales recorded yet.</td></tr>`;
    updateSummary();
    return;
  }

  sales.forEach((s) => {
    const row = document.createElement("tr");
    row.innerHTML = `
  <td data-label="Product">${s.product}</td>
  <td data-label="Details">${s.details}</td>
  <td data-label="Unit Price ($)">${s.price.toFixed(2)}</td>
  <td data-label="Total ($)">${s.total.toFixed(2)}</td>
  <td data-label="Date">${s.date}</td>
  <td data-label="Action"><button class="delete" onclick="deleteSale(${s.id})">🗑️ Delete</button></td>
`;

    salesBody.appendChild(row);
  });

  updateSummary();
}
