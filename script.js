const categories = [
    { id: 'cpu', name: 'ซีพียู (CPU)', icon: 'fas fa-microchip' },
    { id: 'mb', name: 'เมนบอร์ด (MB)', icon: 'fas fa-memory' },
    { id: 'vga', name: 'การ์ดจอ (VGA)', icon: 'fas fa-vr-cardboard' },
    { id: 'ram', name: 'แรม (RAM)', icon: 'fas fa-ticket-alt' },
    { id: 'ssd', name: 'เอสเอสดี (SSD)', icon: 'fas fa-hdd' },
    { id: 'psu', name: 'พาวเวอร์ซัพพลาย (PSU)', icon: 'fas fa-bolt' },
    { id: 'case', name: 'เคส (CASE)', icon: 'fas fa-box' }
];

let products = JSON.parse(localStorage.getItem('pc_products')) || [];
let myBuild = JSON.parse(localStorage.getItem('my_build')) || {};
let currentCat = 'cpu';

// แจ้งเตือน
function showAlert(msg, type = 'error') {
    document.getElementById('alert-message').innerText = msg;
    const icon = document.getElementById('alert-icon');
    icon.className = type === 'success' ? "fas fa-check-circle" : "fas fa-exclamation-circle";
    icon.style.color = type === 'success' ? "#28a745" : "#ff4d4d";
    document.getElementById('custom-alert').style.display = 'flex';
}
function closeAlert() { document.getElementById('custom-alert').style.display = 'none'; }

// แสดงสินค้า (เรียงราคาถูกไปแพง)
function renderProducts(cat) {
    const display = document.getElementById('product-display');
    if (!display) return;
    const filtered = products.filter(p => p.category === cat).sort((a, b) => a.price - b.price);
    display.innerHTML = filtered.map(p => `
        <div class="card">
            <img src="${p.img}" onerror="this.src='https://via.placeholder.com/150'">
            <h4>${p.name}</h4>
            <span class="price-tag">฿${p.price.toLocaleString()}</span>
            <button class="add-btn" onclick="addToBuild('${p.category}', ${p.id})">เลือกอุปกรณ์นี้</button>
        </div>`).join('');
}

// อัปเดต UI (เอาสินค้าใส่ในหมวดหมู่)
function renderUI() {
    const catList = document.getElementById('category-list');
    if (catList) {
        catList.innerHTML = categories.map(cat => {
            const selectedItem = myBuild[cat.id];
            // ถ้าเลือกแล้วให้โชว์ชื่อสินค้า ถ้ายังให้โชว์ "กดเลือกอุปกรณ์"
            const displayText = selectedItem ? selectedItem.name : "กดเลือกอุปกรณ์";
            const displayPrice = selectedItem ? `฿${selectedItem.price.toLocaleString()}` : "";

            return `
            <div class="cat-item ${currentCat === cat.id ? 'active' : ''}" onclick="changeCategory('${cat.id}')">
                <i class="${cat.icon}"></i>
                <div class="cat-info">
                    <span class="cat-label">${cat.name}</span>
                    <span class="cat-value" style="${selectedItem ? 'color:#ff4d4d;' : ''}">${displayText}</span>
                    ${selectedItem ? `<span style="font-size:11px; color:#28a745;">${displayPrice}</span>` : ''}
                </div>
            </div>`;
        }).join('');
    }

    let total = Object.values(myBuild).reduce((sum, item) => sum + item.price, 0);
    if(document.getElementById('total-price')) document.getElementById('total-price').innerText = `฿ ${total.toLocaleString()}.00`;
}

function changeCategory(id) { 
    currentCat = id; 
    if(document.getElementById('current-category-title')) {
        document.getElementById('current-category-title').innerText = categories.find(c => c.id === id).name;
    }
    renderUI(); 
    renderProducts(id); 
}

function addToBuild(cat, id) { 
    myBuild[cat] = products.find(p => p.id === id); 
    localStorage.setItem('my_build', JSON.stringify(myBuild)); 
    renderUI(); 
    showAlert("เลือกสินค้าเรียบร้อย!", "success");
}

function clearBuild() { 
    myBuild = {}; 
    localStorage.removeItem('my_build'); 
    renderUI(); 
}

function printQuotation() { 
    if (Object.keys(myBuild).length === 0) return showAlert("กรุณาเลือกสินค้าก่อน!"); 
    window.print(); 
}

// --- ADMIN ---
function checkAuth() {
    if (document.getElementById('admin-pass').value === "1234") { 
        sessionStorage.setItem('isAdmin', 'true'); 
        showAdmin(); 
    } else showAlert("รหัสผ่านไม่ถูกต้อง!");
}

function showAdmin() {
    const adminPan = document.getElementById('admin-panel');
    if(!adminPan) return;
    document.getElementById('login-section').style.display = 'none';
    adminPan.style.display = 'block';
    adminPan.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
            <div style="flex:1"></div>
            <h2 style="flex:2; text-align:center;">จัดการระบบหลังบ้าน</h2>
            <div style="flex:1; text-align:right;">
                <button onclick="logoutAdmin()" style="padding:8px 15px; background:#333; color:white; border-radius:5px; border:none; cursor:pointer;">ออกจากระบบ</button>
            </div>
        </div>
        <div class="admin-card-full">
            <h4>📦 เพิ่มสินค้าใหม่</h4>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <select id="p-category" style="padding:10px;">${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
                <input type="text" id="p-name" placeholder="ชื่อสินค้า" style="padding:10px;">
                <input type="number" id="p-price" placeholder="ราคา" style="padding:10px;">
                <input type="text" id="p-img" placeholder="URL รูปภาพ" style="padding:10px;">
                <button onclick="addNewProduct()" class="add-btn" style="grid-column: span 2;">ยืนยันการเพิ่มสินค้า</button>
            </div>
        </div>
        <div id="admin-list" class="admin-card-full"></div>`;
    renderAdminList();
}

function renderAdminList() {
    const list = document.getElementById('admin-list');
    list.innerHTML = `<h4>🗄️ สินค้าในระบบ</h4>
    <table class="admin-table">
        <thead><tr><th>รูป</th><th>ชื่อสินค้า</th><th>หมวด</th><th>ราคา</th><th>จัดการ</th></tr></thead>
        <tbody>
            ${products.map(p => `<tr>
                <td><img src="${p.img}" style="width:40px; height:40px; object-fit:contain;"></td>
                <td>${p.name}</td>
                <td>${p.category.toUpperCase()}</td>
                <td>฿${p.price.toLocaleString()}</td>
                <td><button onclick="delP(${p.id})" style="color:red; cursor:pointer; border:none; background:none;"><i class="fas fa-trash"></i> ลบ</button></td>
            </tr>`).join('')}
        </tbody>
    </table>`;
}

function delP(id) {
    if(confirm('ต้องการลบสินค้านี้ใช่หรือไม่?')) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('pc_products', JSON.stringify(products));
        renderAdminList();
    }
}

function addNewProduct() {
    const n = document.getElementById('p-name').value, c = document.getElementById('p-category').value, p = document.getElementById('p-price').value, i = document.getElementById('p-img').value;
    if(!n || !p || !i) return showAlert("กรอกข้อมูลไม่ครบ!");
    products.push({ id: Date.now(), category: c, name: n, price: Number(p), img: i });
    localStorage.setItem('pc_products', JSON.stringify(products));
    renderAdminList();
    showAlert("เพิ่มสินค้าแล้ว!", "success");
}

function logoutAdmin() { sessionStorage.removeItem('isAdmin'); location.reload(); }

window.onload = () => {
    if (document.getElementById('product-display')) { renderUI(); renderProducts('cpu'); }
    if (sessionStorage.getItem('isAdmin') === 'true') showAdmin();
};
function printQuotation() {
    const selectedItems = Object.values(myBuild);
    
    if (selectedItems.length === 0) {
        return showAlert("กรุณาเลือกสินค้าก่อนครับ");
    }

    const printList = document.getElementById('print-items-list');
    const printTotal = document.getElementById('print-total-price');
    
    let total = 0;
    let html = '';

    selectedItems.forEach((item, index) => {
        total += item.price;
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name} (${item.category.toUpperCase()})</td>
                <td>฿${item.price.toLocaleString()}</td>
                <td>1</td>
                <td>฿${item.price.toLocaleString()}</td>
            </tr>
        `;
    });

    printList.innerHTML = html;
    printTotal.innerText = `฿${total.toLocaleString()}.00`;

    // สั่งพิมพ์
    window.print();
}