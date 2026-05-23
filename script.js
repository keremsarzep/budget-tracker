const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

let currentCurrency = localStorage.getItem('currentCurrency') || '$';
let selectedType = 'income';

const list = document.getElementById('transaction-list');
const balance = document.getElementById('total-balance');
const incomeDisplay = document.getElementById('total-income');
const expenseDisplay = document.getElementById('total-expense');
const textInput = document.getElementById('text');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date'); // Yeni DOM Elementi
const currencySelect = document.getElementById('currency-select');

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

function addTransaction(e) {
    e.preventDefault();

    let amountValue = parseFloat(amountInput.value);

    if (textInput.value.trim() === '' || isNaN(amountValue) || amountValue <= 0) {
        alert('Please enter a valid description and amount.');
        return;
    }

    if (selectedType === 'expense') {
        amountValue = -amountValue;
    }

    // TARİH MANTIĞI: Kullanıcı tarih seçmediyse otomatik olarak BUGÜNÜN tarihini ata
    let transactionDate = dateInput.value;
    if (!transactionDate) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        transactionDate = `${yyyy}-${mm}-${dd}`;
    }

    const transaction = {
        id: generateID(),
        text: textInput.value,
        amount: amountValue,
        date: transactionDate // Nesneye tarihi ekledik
    };

    transactions.push(transaction);
    addTransactionDOM(transaction);
    updateValues();
    updateLocalStorage();

    // Formu temizle
    textInput.value = '';
    amountInput.value = '';
    dateInput.value = ''; // Tarih alanını sıfırla
}

function generateID() {
    return Math.floor(Math.random() * 100000000);
}

function addTransactionDOM(transaction) {
    const sign = transaction.amount > 0 ? '+' : '';
    const itemClass = transaction.amount > 0 ? 'plus' : 'minus';

    const item = document.createElement('li');
    item.classList.add('list-item', itemClass);

    // Yeni HTML Yapısı: Üstte İsim-Miktar, Altta şık Tarih Etiketi
    item.innerHTML = `
        <div class="item-info">
            <strong>${transaction.text}</strong>
            <span>${sign}${transaction.amount.toFixed(2)}${currentCurrency}</span>
        </div>
        <div class="transaction-date">${formatDate(transaction.date)}</div>
        <button class="delete-btn" onclick="removeTransaction(${transaction.id})">Delete</button>
    `;

    list.appendChild(item);
}

// Tarih formatını daha okunaklı yapan yardımcı fonksiyon (Örn: 2026-05-23 -> May 23, 2026)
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
    expenseDisplay.innerText = `-$${expense}`;
}

function removeTransaction(id) {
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