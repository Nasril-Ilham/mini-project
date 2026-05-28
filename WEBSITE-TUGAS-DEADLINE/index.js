// ============================================
// 1. DEKLARASI VARIABLE
// ============================================
const list = document.getElementById('list');
const addItemButton = document.getElementById('addItemButton');
const dosenInput = document.getElementById('dosenInput');
const levelInput = document.getElementById('levelInput');
const itemTextInput = document.getElementById('itemTextInput');
const deadlineInput = document.getElementById('deadlineInput');

let editingItem = null;
let tasksArray = [];

// ============================================
// 2. UTILITY FUNCTIONS
// ============================================

// Hitung sisa hari
function calculateDaysLeft(deadlineDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const deadline = new Date(deadlineDate);
    deadline.setHours(0, 0, 0, 0);
    
    const diff = deadline - today;
    const daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return 'Sudah lewat';
    if (daysLeft === 0) return 'Hari ini';
    if (daysLeft === 1) return '1 hari';
    return `${daysLeft} hari`;
}

// ============================================
// 3. LOCALSTORAGE FUNCTIONS
// ============================================

// Simpan ke localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasksArray));
}

// Load dari localStorage
function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasksArray = JSON.parse(saved);
        refreshAllTasks();
        console.log('Tasks loaded dari localStorage, total:', tasksArray.length);
    }
}

// ============================================
// 4. CREATE - INPUT & TAMBAH DATA
// ============================================

function addItem() {
    const dosen = dosenInput.value.trim();
    const level = levelInput.value.trim();
    const itemText = itemTextInput.value.trim();
    const deadline = deadlineInput.value.trim();

    // Validasi
    if (!dosen || !level || !itemText || !deadline) {
        alert('Semua field harus diisi!');
        return;
    }

    console.log('Mode:', editingItem ? 'EDIT' : 'ADD');

    // Jika edit mode
    if (editingItem) {
        console.log('Mengupdate item:', editingItem.getAttribute('data-id'));
        updateItemToStorage(dosen, level, itemText, deadline);
    } else {
        // Mode tambah baru
        console.log('Menambah tugas baru');
        createNewTask(dosen, level, itemText, deadline);
    }

    // SELALU clear form dan edit mode, regardless of mode
    clearInputFields();
    clearEditMode();
    dosenInput.focus();
}

function createNewTask(dosen, level, itemText, deadline) {
    const newTask = {
        id: Date.now().toString(),
        dosen,
        level,
        itemText,
        deadline
    };
    
    tasksArray.push(newTask);
    saveTasks();
    refreshAllTasks(); // Refresh display
    console.log('Tugas baru ditambahkan:', newTask);
}

function clearInputFields() {
    dosenInput.value = '';
    levelInput.value = '';
    itemTextInput.value = '';
    deadlineInput.value = '';
}

// ============================================
// 5. READ - DISPLAY DATA
// ============================================

// Refresh semua tampilan task
function refreshAllTasks() {
    list.innerHTML = ''; // Kosongkan list
    tasksArray.forEach(task => displayTask(task));
    console.log('Tasks refreshed, total:', tasksArray.length);
}

function displayTask(task) {
    const newItem = document.createElement('div');
    newItem.className = 'task-item bg-white border-l-4 border-indigo-500 p-5 rounded-xl shadow-md hover:shadow-lg mb-5';
    newItem.setAttribute('data-id', task.id);
    
    // Tentukan warna berdasarkan level
    let levelColor = 'bg-green-100 text-green-800';
    let levelBgColor = 'bg-green-50';
    if (task.level.toLowerCase() === 'medium') {
        levelColor = 'bg-yellow-100 text-yellow-800';
        levelBgColor = 'bg-yellow-50';
    } else if (task.level.toLowerCase() === 'hard') {
        levelColor = 'bg-red-100 text-red-800';
        levelBgColor = 'bg-red-50';
    }
    
    newItem.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-4 flex-1">
                <input type="checkbox" class="h-5 w-5 rounded cursor-pointer accent-indigo-600 flex-shrink-0" />
                <div class="flex-1 min-w-0">
                    <div class="grid grid-cols-4 gap-8">
                        <div class="flex flex-col">
                            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Dosen</span>
                            <h3 class="text-base font-bold text-gray-800 mt-1 truncate" data-dosen>${task.dosen}</h3>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Level</span>
                            <span class="px-3 py-1 rounded-lg font-semibold text-xs ${levelColor} mt-1 inline-block w-fit">${task.level}</span>
                        </div>
                        <div class="flex flex-col col-span-1">
                            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Deskripsi</span>
                            <h3 class="text-sm font-medium text-gray-700 mt-1 line-clamp-2" data-itemtext>${task.itemText}</h3>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Deadline</span>
                            <h3 class="text-base font-bold text-indigo-600 mt-1" data-deadline>${calculateDaysLeft(task.deadline)}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div class="flex items-center gap-3 ml-6 flex-shrink-0">
                <button class="updateBtn bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 whitespace-nowrap">
                    ✏️ Edit
                </button>
                <button class="deleteBtn bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 whitespace-nowrap">
                    🗑️ Hapus
                </button>
            </div>
        </div>
    `;
    list.appendChild(newItem);
}

// ============================================
// 6. UPDATE - EDIT DATA
// ============================================

function enterEditMode(item, task) {
    dosenInput.value = task.dosen;
    levelInput.value = task.level;
    itemTextInput.value = task.itemText;
    deadlineInput.value = task.deadline;
    
    editingItem = item;
    addItemButton.textContent = 'Save Changes';
    dosenInput.focus();
}

function updateItemToStorage(dosen, level, itemText, deadline) {
    if (!editingItem) return;
    
    const id = editingItem.getAttribute('data-id');
    const taskIndex = tasksArray.findIndex(t => t.id === id);
    
    if (taskIndex !== -1) {
        tasksArray[taskIndex] = { id, dosen, level, itemText, deadline };
        saveTasks();
        refreshAllTasks(); // Refresh display
        console.log('Update berhasil:', { dosen, level, itemText, deadline });
    }
}

function clearEditMode() {
    addItemButton.textContent = 'Add Item';
    editingItem = null;
}

// ============================================
// 7. DELETE - HAPUS DATA
// ============================================

function deleteItem(item) {
    const checkbox = item.querySelector('input[type="checkbox"]');
    
    if (!checkbox.checked) {
        alert('Silakan check checkbox dulu sebelum menghapus!');
        return;
    }
    
    if (confirm('Yakin ingin menghapus item ini?')) {
        const id = item.getAttribute('data-id');
        tasksArray = tasksArray.filter(t => t.id !== id);
        saveTasks();
        refreshAllTasks(); // Refresh display
        console.log('Tugas dihapus, sisa:', tasksArray.length);
    }
}

// ============================================
// 8. EVENT LISTENERS
// ============================================

// Tombol Add Item
addItemButton.addEventListener('click', () => {
    console.log('Add/Save button diklik, editingItem:', editingItem ? 'ada' : 'kosong');
    addItem();
});

// Update & Delete buttons (Event Delegation)
list.addEventListener('click', (e) => {
    const item = e.target.closest('[data-id]');
    
    if (e.target.classList.contains('updateBtn') && item) {
        console.log('Update button diklik');
        const id = item.getAttribute('data-id');
        const task = tasksArray.find(t => t.id === id);
        if (task) {
            console.log('Masuk edit mode untuk:', task.dosen);
            enterEditMode(item, task);
        }
    }

    if (e.target.classList.contains('deleteBtn') && item) {
        console.log('Delete button diklik');
        deleteItem(item);
    }
});

// Enter key untuk submit
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && 
        (e.target === dosenInput || e.target === levelInput || 
         e.target === itemTextInput || e.target === deadlineInput)) {
        addItem();
    }
});

// ============================================
// 9. INITIALIZATION
// ============================================

window.addEventListener('DOMContentLoaded', () => {
    loadTasks();
});

