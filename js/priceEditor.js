// priceEditor.js
// Handles opening, populating, and saving edits to material prices.

// Assuming a global `materialPrices` object exists (e.g., from planner.js).
// Each entry: { name: 'Material', unit: 'm2', price: 12000 }

function openPriceModal() {
  const modal = document.getElementById('price-modal');
  modal.style.display = 'flex';
  populatePriceTable();
}

function closePriceModal() {
  document.getElementById('price-modal').style.display = 'none';
}

function populatePriceTable() {
  const tbody = document.getElementById('price-modal-body');
  tbody.innerHTML = '';
  if (!window.materialPrices) return;
  window.materialPrices.forEach((item, idx) => {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = item.name;
    const tdUnit = document.createElement('td');
    tdUnit.textContent = item.unit;
    const tdPrice = document.createElement('td');
    tdPrice.className = 'text-right';
    const input = document.createElement('input');
    input.type = 'number';
    input.min = 0;
    input.value = item.price;
    input.style.width = '100%';
    input.onchange = (e) => {
      window.materialPrices[idx].price = parseFloat(e.target.value) || 0;
    };
    tdPrice.appendChild(input);
    tr.appendChild(tdName);
    tr.appendChild(tdUnit);
    tr.appendChild(tdPrice);
    tbody.appendChild(tr);
  });
}

function savePriceChanges() {
  // Recalculate budget after price changes.
  if (typeof recalculateBudget === 'function') {
    recalculateBudget();
  }
  closePriceModal();
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('btn-price-edit');
  if (openBtn) openBtn.addEventListener('click', openPriceModal);
  document.getElementById('price-modal-close').addEventListener('click', closePriceModal);
  document.getElementById('price-save-btn').addEventListener('click', savePriceChanges);
});
