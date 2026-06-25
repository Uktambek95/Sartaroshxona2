// Material prices database (from D:\Dastur\Sartaroshxona\qurilish materiallarining o'rtacha narxlari.txt)
const materialPrices = {
    wall: {
        'gazoblok_d500': { name: 'Gazoblok D500 (O\'rtacha)', price: 560000, unit: 'm³', coverage: 1 }, // 1m3 of gazoblok
        'penoblok': { name: 'Penoblok D600 (Hamyonbop)', price: 460000, unit: 'm³', coverage: 1 },
        'pishgan_gisht': { name: 'Pishgan Qizil G\'isht (Standart)', price: 2000, unit: 'dona', coverage: 400 }, // 400 bricks per m3
        'shlakablok': { name: 'Shlakablok (Byudjet)', price: 1300, unit: 'dona', coverage: 72 } // 72 blocks per m3
    },
    floor_barber: {
        'laminat_8mm': { name: 'Laminat 8mm (Xitoy)', price: 60000, unit: 'm²', coverage: 1 },
        'laminat_12mm': { name: 'Laminat 12mm (Premium dizayn)', price: 104900, unit: 'm²', coverage: 1 },
        'keramogranit_ortacha': { name: 'Keramogranit 60x60 (O\'rtacha)', price: 100000, unit: 'm²', coverage: 1 },
        'parket': { name: 'Tabiiy Parket (Qimmatbaho)', price: 200000, unit: 'm²', coverage: 1 }
    },
    floor_bath: {
        'keramogranit_azer': { name: 'Keramogranit 60x60 (Azerbayjon)', price: 450000, unit: 'm²', coverage: 1 },
        'keramogranit_premium': { name: 'Keramogranit (Premium sifat)', price: 150000, unit: 'm²', coverage: 1 },
        'keramik_plitka': { name: 'Keramik Plitka (Oddiy)', price: 80000, unit: 'm²', coverage: 1 }
    },
    floor_bakery: {
        'keramogranit_ortacha': { name: 'Keramogranit 60x60', price: 100000, unit: 'm²', coverage: 1 },
        'linoleum_yarim_tijorat': { name: 'Yarim tijorat Linoleumi', price: 90000, unit: 'm²', coverage: 1 },
        'tijorat_linoleum': { name: 'Tijorat Linoleumi (Chidamli)', price: 140000, unit: 'm²', coverage: 1 }
    },
    ceiling: {
        'gipsokarton_knauf': { name: 'Gipsokarton KNAUF osma shift', price: 28500, unit: 'list', coverage: 0.35 }, // ~0.35 list per m2
        'plastik_panellar': { name: 'Plastik panellar (Arzon)', price: 45000, unit: 'm²', coverage: 1 }
    },
    fireplace: {
        'kamin_kotyol': { name: 'Kaminli pechka + Isitish suvi qozoni', price: 7500000, unit: 'to\'plam', coverage: 1 },
        'oddiy_kamin': { name: 'Kamin (Faqat isitish uchun)', price: 4500000, unit: 'to\'plam', coverage: 1 },
        'none': { name: 'O\'rnatilmasin', price: 0, unit: 'to\'plam', coverage: 0 }
    }
};

// Application State
const state = {
    hasShower: true, // Default true as per Novvoyxona losing 1m for shower
    fireplacePos: '1', // 1: Barber & Bath (Default), 2: Bath & Bakery, 3: None
    barberPremium: '3', // '3': 3-person (Standard), '1': 1-person (Premium)
    wallMaterial: 'gazoblok_d500',
    barberFloor: 'laminat_12mm',
    bathFloor: 'keramogranit_premium',
    bakeryFloor: 'keramogranit_ortacha',
    ceilingMaterial: 'gipsokarton_knauf',
    fireplaceType: 'kamin_kotyol',
    waitingWater: true,
    waitingClothes: true,
    waitingShelves: true
};

// Calculations Constants
const TOTAL_LENGTH = 15; // meters
const TOTAL_WIDTH = 6;  // meters
const HEIGHT = 3.0;     // meters ceiling height
const WALL_THICKNESS = 0.3; // 30cm outer walls
const INT_WALL_THICKNESS = 0.15; // 15cm inner partition walls

document.addEventListener('DOMContentLoaded', () => {
    initUI();
    calculateSmeta();
});

function initUI() {
    // Toggles for Shower
    const btnShowerYes = document.getElementById('btn-shower-yes');
    const btnShowerNo = document.getElementById('btn-shower-no');
    
    btnShowerYes.addEventListener('click', () => {
        state.hasShower = true;
        btnShowerYes.classList.add('active');
        btnShowerNo.classList.remove('active');
        updateLayout();
        calculateSmeta();
    });
    
    btnShowerNo.addEventListener('click', () => {
        state.hasShower = false;
        btnShowerNo.classList.add('active');
        btnShowerYes.classList.remove('active');
        updateLayout();
        calculateSmeta();
    });

    // Fireplace position selector
    const fireplaceBtns = document.querySelectorAll('[data-fireplace-pos]');
    fireplaceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            fireplaceBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.fireplacePos = btn.getAttribute('data-fireplace-pos');
            updateLayout();
            calculateSmeta();
        });
    });

    // Barber capacity toggles
    const barberCapacityBtns = document.querySelectorAll('[data-barber-cap]');
    barberCapacityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            barberCapacityBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.barberPremium = btn.getAttribute('data-barber-cap');
            updateBarberCapacityUI();
            calculateSmeta();
        });
    });

    // Material selectors listeners
    document.getElementById('select-wall').addEventListener('change', (e) => {
        state.wallMaterial = e.target.value;
        calculateSmeta();
    });
    document.getElementById('select-barber-floor').addEventListener('change', (e) => {
        state.barberFloor = e.target.value;
        calculateSmeta();
    });
    document.getElementById('select-bath-floor').addEventListener('change', (e) => {
        state.bathFloor = e.target.value;
        calculateSmeta();
    });
    document.getElementById('select-bakery-floor').addEventListener('change', (e) => {
        state.bakeryFloor = e.target.value;
        calculateSmeta();
    });
    document.getElementById('select-ceiling').addEventListener('change', (e) => {
        state.ceilingMaterial = e.target.value;
        calculateSmeta();
    });
    document.getElementById('select-fireplace').addEventListener('change', (e) => {
        state.fireplaceType = e.target.value;
        
        // Synchronize fireplace position buttons
        const fireplaceControls = document.getElementById('fireplace-controls-row');
        if (state.fireplaceType === 'none') {
            fireplaceControls.style.opacity = '0.5';
            fireplaceControls.style.pointerEvents = 'none';
        } else {
            fireplaceControls.style.opacity = '1';
            fireplaceControls.style.pointerEvents = 'auto';
        }
        calculateSmeta();
    });

    // Modal Events
    const modal = document.getElementById('gallery-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalText = document.getElementById('modal-text');
    const modalClose = document.querySelector('.modal-close');

    document.querySelectorAll('.gallery-card').forEach(card => {
        card.addEventListener('click', () => {
            const imgSrc = card.getAttribute('data-img');
            const title = card.querySelector('h4').textContent;
            const desc = card.querySelector('p').textContent;

            modalImg.src = imgSrc;
            modalTitle.textContent = title;
            modalText.textContent = desc;
            modal.style.display = 'flex';
        });
    });

    modalClose.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Waiting Area Item Toggles
    const setupWaitingToggle = (btnId, stateProp) => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener('click', () => {
                state[stateProp] = !state[stateProp];
                if (state[stateProp]) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
                calculateSmeta();
            });
        }
    };
    setupWaitingToggle('btn-wait-water', 'waitingWater');
    setupWaitingToggle('btn-wait-clothes', 'waitingClothes');
    setupWaitingToggle('btn-wait-shelves', 'waitingShelves');
}

function updateLayout() {
    const planGrid = document.getElementById('plan-grid');
    const labelBakerySize = document.getElementById('label-bakery-size');
    const labelBathSize = document.getElementById('label-bath-size');
    
    // Shower toggle visual updates
    if (state.hasShower) {
        planGrid.classList.add('has-shower');
        labelBakerySize.textContent = '4.0m x 6.0m (24.0 m²)';
        labelBathSize.textContent = '5.0m x 6.0m (30.0 m²)';
    } else {
        planGrid.classList.remove('has-shower');
        labelBakerySize.textContent = '5.0m x 6.0m (30.0 m²)';
        labelBathSize.textContent = '5.0m x 6.0m (30.0 m²)';
    }

    // Fireplace position updates
    const fireplace = document.getElementById('fireplace-marker');
    if (state.fireplaceType === 'none' || state.fireplacePos === 'none') {
        fireplace.classList.add('hidden');
    } else {
        fireplace.classList.remove('hidden');
        fireplace.className = 'fireplace-element'; // Reset positions
        
        if (state.fireplacePos === '1') {
            fireplace.classList.add('fireplace-pos-1');
            fireplace.title = "Kamin: Sartaroshxona va Hammom o'rtasida";
        } else if (state.fireplacePos === '2') {
            fireplace.classList.add('fireplace-pos-2');
            fireplace.title = "Kamin: Hammom va Novvoyxona o'rtasida";
        } else if (state.fireplacePos === '3') {
            fireplace.classList.add('fireplace-pos-3');
            fireplace.title = "Kamin: Sartaroshxona yuqori qismida";
        }
    }
}

function updateBarberCapacityUI() {
    const detailList = document.getElementById('barber-details-list');
    if (state.barberPremium === '1') {
        detailList.innerHTML = `
            <div class="room-detail-item"><i class="icon-scissors"></i> 1 ta Hashamatli VIP joy</div>
            <div class="room-detail-item"><i class="icon-bed"></i> Keng kutish maydoni (Kojany divan)</div>
            <div class="room-detail-item">☕ Kofe-bar va Premium stend</div>
        `;
    } else {
        detailList.innerHTML = `
            <div class="room-detail-item"><i class="icon-scissors"></i> 3 ta Ishchi joy</div>
            <div class="room-detail-item"><i class="icon-bed"></i> Kutish zali (3-4 kishi)</div>
            <div class="room-detail-item">🧼 Soch yuvish uchun maxsus rakovina</div>
        `;
    }
}

function formatUZS(amount) {
    return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(amount);
}

function calculateSmeta() {
    // 1. Calculate Areas
    const totalArea = TOTAL_LENGTH * TOTAL_WIDTH; // 90 m2
    const barberArea = 5 * TOTAL_WIDTH; // 30 m2
    
    let bathArea = 5 * TOTAL_WIDTH; // 30 m2
    let showerArea = 0;
    let bakeryArea = 5 * TOTAL_WIDTH; // 30 m2

    if (state.hasShower) {
        // Small shower footprint (1m x 1.5m) ~1.5 m²
        const showerWidth = 1; // meters
        const showerDepth = 1.5; // meters
        showerArea = showerWidth * showerDepth; // ~1.5 m²
        // Bakery area stays the same (30 m2) when shower exists
    }
    // No else needed; showerArea remains 0 when no shower.

    let showerArea = 0;
    let bakeryArea = 5 * TOTAL_WIDTH; // 30 m2

    if (state.hasShower) {
        // Small shower footprint (1m x 1.5m) ~1.5 m²
        const showerWidth = 1; // meters
        const showerDepth = 1.5; // meters
        showerArea = showerWidth * showerDepth; // ~1.5 m²
    }
        showerArea = 1 * TOTAL_WIDTH; // 6 m2
        bakeryArea = 4 * TOTAL_WIDTH; // 24 m2
        // Shower is technically partitioned inside the bakery section, but belongs to bath zone visually
    }

    // 2. Outer Wall Calculations
    // Perimeter = (15 + 6) * 2 = 42 meters
    // Height = 3.0m
    // Total Wall Area = 42 * 3 = 126 m2
    // Minus Doors and Windows (~20 m2 of window and door openings)
    const windowDoorArea = 18;
    const netWallArea = 126 - windowDoorArea;
    const outerWallVolume = netWallArea * WALL_THICKNESS; // 108 * 0.3 = 32.4 m3

    // 3. Inner Partition Walls (Dividing Barber/Bath, and Bath/Bakery)
    // 2 walls of 6 meters length, 3 meters height = 36 m2
    // Plus shower partition wall (if shower enabled) = 6 meters length, 3 meters height = 18 m2
    let innerWallArea = 36;
    if (state.hasShower) {
        innerWallArea += 18;
    }
    const innerWallVolume = innerWallArea * INT_WALL_THICKNESS; // ~5.4 m3 or 8.1 m3

    const totalWallVolume = outerWallVolume + innerWallVolume;

    // 4. Calculations of Materials
    const smeta = [];
    let grandTotal = 0;

    // A. Wall Materials
    const selectedWall = materialPrices.wall[state.wallMaterial];
    let wallQty = totalWallVolume * selectedWall.coverage;
    let wallCost = Math.round(wallQty * selectedWall.price);
    smeta.push({
        item: `Devor materiali (${selectedWall.name})`,
        qty: wallQty.toFixed(1),
        unit: selectedWall.unit,
        price: selectedWall.price,
        total: wallCost
    });
    grandTotal += wallCost;

    // B. Barber Floor
    const selectedBarberFloor = materialPrices.floor_barber[state.barberFloor];
    let bFloorCost = Math.round(barberArea * selectedBarberFloor.price);
    smeta.push({
        item: `Sartaroshxona poli (${selectedBarberFloor.name})`,
        qty: barberArea,
        unit: 'm²',
        price: selectedBarberFloor.price,
        total: bFloorCost
    });
    grandTotal += bFloorCost;

    // C. Bathroom & Shower Floor
    const selectedBathFloor = materialPrices.floor_bath[state.bathFloor];
    let totalBathArea = bathArea + (state.hasShower ? showerArea : 0);
    let bathFloorCost = Math.round(totalBathArea * selectedBathFloor.price);
    smeta.push({
        item: `Hammom va Dush poli (${selectedBathFloor.name})`,
        qty: totalBathArea,
        unit: 'm²',
        price: selectedBathFloor.price,
        total: bathFloorCost
    });
    grandTotal += bathFloorCost;

    // D. Bakery Floor
    const selectedBakeryFloor = materialPrices.floor_bakery[state.bakeryFloor];
    let bakeryFloorCost = Math.round(bakeryArea * selectedBakeryFloor.price);
    smeta.push({
        item: `Novvoyxona poli (${selectedBakeryFloor.name})`,
        qty: bakeryArea,
        unit: 'm²',
        price: selectedBakeryFloor.price,
        total: bakeryFloorCost
    });
    grandTotal += bakeryFloorCost;

    // E. Ceiling Materials
    const selectedCeiling = materialPrices.ceiling[state.ceilingMaterial];
    let ceilingQty = totalArea * selectedCeiling.coverage;
    let ceilingCost = Math.round(ceilingQty * selectedCeiling.price);
    smeta.push({
        item: `Shift gipsokarton/panellar (${selectedCeiling.name})`,
        qty: ceilingQty.toFixed(1),
        unit: selectedCeiling.unit,
        price: selectedCeiling.price,
        total: ceilingCost
    });
    grandTotal += ceilingCost;

    // F. Fireplace
    const selectedFireplace = materialPrices.fireplace[state.fireplaceType];
    if (state.fireplaceType !== 'none') {
        smeta.push({
            item: selectedFireplace.name,
            qty: 1,
            unit: selectedFireplace.unit,
            price: selectedFireplace.price,
            total: selectedFireplace.price
        });
        grandTotal += selectedFireplace.price;
    }

    // G. Cement and Sand estimate for plastering & masonry
    // Standard estimation: ~100 bags of cement, ~15 m3 sand
    const cementCost = 80 * 32500; // 80 bags M400 Shaffof
    const sandCost = 15 * 95000; // 15 m3 clayish sand
    const gravelCost = 10 * 290000; // 10 m3 sheben for foundation
    const foundationCost = cementCost + sandCost + gravelCost;
    smeta.push({
        item: "Tsement, qum va poydevor toshlari",
        qty: 1,
        unit: "loyiha",
        price: foundationCost,
        total: foundationCost
    });
    grandTotal += foundationCost;

    // G2. Waiting Area Extras
    if (state.waitingWater) {
        smeta.push({
            item: "Kutish zali: Suv dispenseri",
            qty: 1,
            unit: "dona",
            price: 200000,
            total: 200000
        });
        grandTotal += 200000;
    }
    if (state.waitingClothes) {
        smeta.push({
            item: "Kutish zali: Kiyim ilgich",
            qty: 1,
            unit: "dona",
            price: 150000,
            total: 150000
        });
        grandTotal += 150000;
    }
    if (state.waitingShelves) {
        smeta.push({
            item: "Kutish zali: Mahsulot va suv sotish tokchasi",
            qty: 1,
            unit: "to'plam",
            price: 500000,
            total: 500000
        });
        grandTotal += 500000;
    }

    // H. Labor Cost Estimate (approx 35% of materials)
    const laborCost = Math.round(grandTotal * 0.35);
    smeta.push({
        item: "Usta va quruvchilar xizmat haqi (35%)",
        qty: 1,
        unit: "xizmat",
        price: laborCost,
        total: laborCost
    });
    grandTotal += laborCost;

    // Update Table UI
    const tableBody = document.getElementById('smeta-table-body');
    tableBody.innerHTML = '';

    smeta.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.item}</td>
            <td>${row.qty} ${row.unit}</td>
            <td class="text-right">${formatUZS(row.price)}</td>
            <td class="text-right" style="font-weight: 600; color: #fff;">${formatUZS(row.total)}</td>
        `;
        tableBody.appendChild(tr);
    });

    // Update Grand Total Card
    document.getElementById('total-budget-amount').textContent = formatUZS(grandTotal);
}
