const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

let currentCurrency = localStorage.getItem('currentCurrency') || '$';
let selectedType = 'income';
let editId = null; // YENİ: Düzenlenen elemanın ID'sini tutar (null ise yeni ekleme modundadır)

const list = document.getElementById('transaction-list');
const balance = document.getElementById('total-balance');
const incomeDisplay = document.getElementById('total-income');
const expenseDisplay = document.getElementById('total-expense');
const textInput = document.getElementById('text');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const currencySelect = document.getElementById('currency-select');
const submitBtn = document.getElementById('submit-btn');
const formTitle = document.getElementById('form-title');

function changeCurrency() {
    currentCurrency = currencySelect.value;
    localStorage.setItem('currentCurrency', currentCurrency);
    init();
}

function setTransactionType(type) {
    selectedType = type;
    document.getElementById('type-income').classList.remove('active');
    document.getElementById('type-expense').classList.remove('active');
    document.getElementById(`type-${type}`).classList.add('active');
}

// YENİ: Form gönderildiğinde mod kontrolü yapan ana fonksiyon
function handleFormSubmit(e) {
    e.preventDefault();

    let amountValue = parseFloat(amountInput.value);
    if (textInput.value.trim() === '' || isNaN(amountValue) || amountValue <= 0) {
        alert('Please enter a valid description and amount.');
        return;
    }

    if (selectedType === 'expense') {
        amountValue = -amountValue;
    }

    let transactionDate = dateInput.value;
    if (!transactionDate) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        transactionDate = `${yyyy}-${mm}-${dd}`;
    }

    if (editId !== null) {
        // --- DÜZENLEME MODU (UPDATE) ---
        transactions = transactions.map(t => {
            if (t.id === editId) {
                return { id: editId, text: textInput.value, amount: amountValue, date: transactionDate };
            }
            return t;
        });
        
        // Modu sıfırla ve arayüzü eski haline getir
        editId = null;
        submitBtn.innerText = "Add Transaction";
        submitBtn.classList.remove('edit-mode');
        formTitle.innerText = "New Transaction";
    } else {
        // --- YENİ EKLEME MODU (ADD) ---
        const transaction = {
            id: generateID(),
            text: textInput.value,
            amount: amountValue,
            date: transactionDate
        };
        transactions.push(transaction);
    }

    updateLocalStorage();
    init();

    // Formu temizle
    textInput.value = '';
    amountInput.value = '';
    dateInput.value = '';
}

function generateID() {
    return Math.floor(Math.random() * 100000000);
}

function addTransactionDOM(transaction) {
    const sign = transaction.amount > 0 ? '+' : '';
    const itemClass = transaction.amount > 0 ? 'plus' : 'minus';

    const item = document.createElement('li');
    item.classList.add('list-item', itemClass);

    // Yan yana Edit ve Delete butonları eklendi
    item.innerHTML = `
        <div class="item-info">
            <strong>${transaction.text}</strong>
            <span>${sign}${Math.abs(transaction.amount).toFixed(2)}${currentCurrency}</span>
        </div>
        <div class="transaction-date">${formatDate(transaction.date)}</div>
        <div class="action-btns">
            <button class="edit-btn" onclick="startEdit(${transaction.id})">Edit</button>
            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">Delete</button>
        </div>
    `;

    list.appendChild(item);
}

// YENİ: Bir elemanın "Edit" butonuna basıldığında değerleri forma dolduran fonksiyon
function startEdit(id) {
    const targetTransaction = transactions.find(t => t.id === id);
    if (!targetTransaction) return;

    // Global editId'yi eşitle (düzenleme moduna gir)
    editId = id;

    // Form alanlarını doldur
    textInput.value = targetTransaction.text;
    amountInput.value = Math.abs(targetTransaction.amount);
    dateInput.value = targetTransaction.date;

    // Gelir mi gider mi kontrol et ve selector'ı güncelle
    if (targetTransaction.amount > 0) {
        setTransactionType('income');
    } else {
        setTransactionType('expense');
    }

    // Form Başlığını ve Butonu "Update" moduna çek
    formTitle.innerText = "Update Transaction";
    submitBtn.innerText = "Update Transaction";
    submitBtn.classList.add('edit-mode');

    // Kullanıcının odağını yukarıdaki forma kaydır
    textInput.focus();
}

function formatDate(dateString) {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', options);
}

function updateValues() {
    const amounts = transactions.map(t => t.amount);
    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
    
    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0)
        .toFixed(2);

    const expense = (
        amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1
    ).toFixed(2);

    const sign = total < 0 ? '-' : '';
    balance.innerText = `${sign}${currentCurrency}${Math.abs(total).toFixed(2)}`;
    incomeDisplay.innerText = `+${currentCurrency}${income}`;
    expenseDisplay.innerText = `-${currentCurrency}${expense}`;
}

function removeTransaction(id) {
    // Eğer o sırada düzenlenen eleman silindiyse modu sıfırla
    if (editId === id) {
        editId = null;
        submitBtn.innerText = "Add Transaction";
        submitBtn.classList.remove('edit-mode');
        formTitle.innerText = "New Transaction";
    }
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function init() {
    currencySelect.value = currentCurrency;
    list.innerHTML = '';
    transactions.forEach(addTransactionDOM);
    updateValues();
}

init();