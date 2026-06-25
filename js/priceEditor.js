// priceEditor.js
// Handles opening, populating, and saving edits to material prices.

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
  
  // Access global materialPrices from planner.js
  const prices = window.materialPrices || (typeof materialPrices !== 'undefined' ? materialPrices : null);
  if (!prices) return;

  for (const category in prices) {
    for (const itemKey in prices[category]) {
      const item = prices[category][itemKey];
      if (itemKey === 'none') continue; // Skip "none" options

      const tr = document.createElement('tr');
      
      const tdName = document.createElement('td');
      tdName.textContent = item.name;
      tdName.style.color = '#fff';
      tdName.style.padding = '0.75rem';
      
      const tdUnit = document.createElement('td');
      tdUnit.textContent = item.unit;
      tdUnit.style.color = 'var(--text-secondary)';
      tdUnit.style.padding = '0.75rem';
      
      const tdPrice = document.createElement('td');
      tdPrice.className = 'text-right';
      tdPrice.style.padding = '0.75rem';
      
      const input = document.createElement('input');
      input.type = 'number';
      input.min = 0;
      input.value = item.price;
      input.style.width = '150px';
      input.style.padding = '0.4rem 0.6rem';
      input.style.background = 'rgba(15, 23, 42, 0.6)';
      input.style.border = '1px solid var(--border-color)';
      input.style.color = '#fff';
      input.style.borderRadius = 'var(--border-radius-sm)';
      input.style.textAlign = 'right';
      
      input.onchange = (e) => {
        item.price = parseFloat(e.target.value) || 0;
      };
      
      tdPrice.appendChild(input);
      tr.appendChild(tdName);
      tr.appendChild(tdUnit);
      tr.appendChild(tdPrice);
      tbody.appendChild(tr);
    }
  }
}

function savePriceChanges() {
  // Recalculate budget after price changes.
  if (typeof calculateSmeta === 'function') {
    calculateSmeta();
  }
  closePriceModal();
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('btn-price-edit');
  if (openBtn) openBtn.addEventListener('click', openPriceModal);
  
  const closeBtn = document.getElementById('price-modal-close');
  if (closeBtn) closeBtn.addEventListener('click', closePriceModal);
  
  const saveBtn = document.getElementById('price-save-btn');
  if (saveBtn) saveBtn.addEventListener('click', savePriceChanges);
});
