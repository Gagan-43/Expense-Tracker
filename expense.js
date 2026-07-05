// =====================================
// SPENDWISE - INDIA EXPENSE TRACKER
// =====================================

const STORAGE_KEY = "spendwise_india_tracker_v1";

let transactions = JSON.parse(
    localStorage.getItem(STORAGE_KEY)
) || [];

let cityChart;
let trendChart;

// =====================================
// DOM
// =====================================

const form = document.getElementById("transactionForm");
const transactionList =
    document.getElementById("transactionList");

const leaderboard =
    document.getElementById("leaderboard");

const totalBalance =
    document.getElementById("totalBalance");

const totalIncome =
    document.getElementById("totalIncome");

const totalExpense =
    document.getElementById("totalExpense");

const totalSavings =
    document.getElementById("totalSavings");

const topCity =
    document.getElementById("topCity");

const topCityAmount =
    document.getElementById("topCityAmount");

const smartTipText =
    document.getElementById("smartTipText");

// =====================================
// SAVE
// =====================================

function saveTransactions() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
    );
}

// =====================================
// FORMAT
// =====================================

function formatCurrency(value) {
    return "₹" + Number(value)
        .toLocaleString("en-IN");
}

// =====================================
// ADD TRANSACTION
// =====================================

form.addEventListener("submit", function(e) {

    e.preventDefault();

    const description =
        document.getElementById("description")
        .value
        .trim();

    const amount =
        parseFloat(
            document.getElementById("amount").value
        );

    const city =
        document.getElementById("city").value;

    const type =
        document.getElementById("type").value;

    if (
        !description ||
        !city ||
        isNaN(amount) ||
        amount <= 0
    ) {
        alert("Please fill all fields.");
        return;
    }

    const transaction = {

        id: Date.now(),

        description,

        amount,

        city,

        type,

        date: new Date()
        .toLocaleDateString("en-IN")
    };

    transactions.unshift(transaction);

    saveTransactions();

    form.reset();

    updateDashboard();
});

// =====================================
// DELETE
// =====================================

function deleteTransaction(id) {

    transactions =
    transactions.filter(
        item => item.id !== id
    );

    saveTransactions();

    updateDashboard();
}

// =====================================
// RENDER TRANSACTIONS
// =====================================

function renderTransactions() {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        transactionList.innerHTML = `
        <p style="opacity:.7">
            No transactions yet.
        </p>
        `;

        return;
    }

    transactions
    .slice(0, 10)
    .forEach(item => {

        const icon =
        item.type === "income"
        ? "fa-arrow-trend-up"
        : "fa-arrow-trend-down";

        const amountClass =
        item.type === "income"
        ? "amount-income"
        : "amount-expense";

        const sign =
        item.type === "income"
        ? "+"
        : "-";

        const bg =
        item.type === "income"
        ? "#123f2b"
        : "#4c1e24";

        const div =
        document.createElement("div");

        div.className =
        "transaction";

        div.innerHTML = `

        <div class="transaction-left">

            <div
            class="transaction-icon"
            style="background:${bg}">

                <i class="fa-solid ${icon}"></i>

            </div>

            <div>

                <div class="transaction-title">
                    ${item.description}
                </div>

                <div class="transaction-city">
                    ${item.city}
                </div>

            </div>

        </div>

        <div class="transaction-right">

            <div class="${amountClass}">
                ${sign}${formatCurrency(item.amount)}
            </div>

            <div class="transaction-date">
                ${item.date}
            </div>

            <button
            style="
            margin-top:8px;
            background:#ef4444;
            border:none;
            color:white;
            padding:6px 10px;
            border-radius:8px;
            cursor:pointer;
            "
            onclick="deleteTransaction(${item.id})">
                Delete
            </button>

        </div>
        `;

        transactionList.appendChild(div);
    });
}

// =====================================
// TOTALS
// =====================================

function updateTotals() {

    const income =
    transactions
    .filter(t => t.type === "income")
    .reduce((sum,t) =>
    sum + t.amount, 0);

    const expense =
    transactions
    .filter(t => t.type === "expense")
    .reduce((sum,t) =>
    sum + t.amount, 0);

    const balance =
    income - expense;

    totalIncome.textContent =
    formatCurrency(income);

    totalExpense.textContent =
    formatCurrency(expense);

    totalBalance.textContent =
    formatCurrency(balance);

    totalSavings.textContent =
    formatCurrency(balance);
}

// =====================================
// CITY ANALYTICS
// =====================================

function getCityTotals() {

    const cityTotals = {};

    transactions.forEach(item => {

        if(item.type === "expense") {

            cityTotals[item.city] =
            (cityTotals[item.city] || 0)
            + item.amount;
        }
    });

    return cityTotals;
}

// =====================================
// LEADERBOARD
// =====================================

function renderLeaderboard() {

    leaderboard.innerHTML = "";

    const cityTotals =
    getCityTotals();

    const sorted =
    Object.entries(cityTotals)
    .sort((a,b)=>b[1]-a[1]);

    if(sorted.length === 0){

        leaderboard.innerHTML =
        "<p>No expense data available.</p>";

        return;
    }

    const highest =
    sorted[0][1];

    sorted.forEach(([city,total]) => {

        const percent =
        (total/highest)*100;

        const row =
        document.createElement("div");

        row.className =
        "leader-item";

        row.innerHTML = `

        <div class="leader-head">

            <div class="leader-city">
                🏙️ ${city}
            </div>

            <strong>
                ${formatCurrency(total)}
            </strong>

        </div>

        <div class="progress">

            <div
            class="progress-bar"
            style="
            width:${percent}%">
            </div>

        </div>
        `;

        leaderboard.appendChild(row);
    });

    topCity.textContent =
    sorted[0][0];

    topCityAmount.textContent =
    formatCurrency(sorted[0][1]);
}

// =====================================
// CITY CHART
// =====================================

function renderCityChart() {

    const cityTotals =
    getCityTotals();

    const labels =
    Object.keys(cityTotals);

    const values =
    Object.values(cityTotals);

    const ctx =
    document.getElementById("cityChart");

    if(cityChart){
        cityChart.destroy();
    }

    cityChart =
    new Chart(ctx, {

        type:"doughnut",

        data:{

            labels,

            datasets:[{

                data:values,

                backgroundColor:[
                    "#7c4dff",
                    "#00c2ff",
                    "#22c55e",
                    "#ff5f6d",
                    "#ffb347",
                    "#4ade80",
                    "#38bdf8",
                    "#c084fc"
                ],

                borderWidth:0
            }]
        },

        options:{

            plugins:{

                legend:{
                    labels:{
                        color:"#fff"
                    }
                }
            }
        }
    });
}

// =====================================
// TREND CHART
// =====================================

function renderTrendChart() {

    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun"
    ];

    const expenses =
    [12000,18000,14000,22000,19000,26000];

    const ctx =
    document.getElementById("trendChart");

    if(trendChart){
        trendChart.destroy();
    }

    trendChart =
    new Chart(ctx, {

        type:"line",

        data:{

            labels:months,

            datasets:[{

                label:"Expenses",

                data:expenses,

                tension:.4,

                fill:true,

                borderColor:"#00c2ff",

                backgroundColor:
                "rgba(0,194,255,.15)"
            }]
        },

        options:{

            scales:{

                x:{
                    ticks:{
                        color:"#fff"
                    }
                },

                y:{
                    ticks:{
                        color:"#fff"
                    }
                }
            },

            plugins:{

                legend:{
                    labels:{
                        color:"#fff"
                    }
                }
            }
        }
    });
}

// =====================================
// SMART INSIGHTS
// =====================================

function updateSmartInsights() {

    const cityTotals =
    getCityTotals();

    const sorted =
    Object.entries(cityTotals)
    .sort((a,b)=>b[1]-a[1]);

    if(sorted.length === 0){

        smartTipText.textContent =
        "Add transactions to receive insights.";

        return;
    }

    const city =
    sorted[0][0];

    const amount =
    sorted[0][1];

    smartTipText.textContent =
    `Your highest spending city is ${city} with total expenses of ${formatCurrency(amount)}. Consider setting a city-specific budget to improve savings.`;
}

// =====================================
// DEMO DATA
// =====================================

function loadDemoData() {

    if(transactions.length > 0){
        return;
    }

    transactions = [

        {
            id:1,
            description:"Salary",
            amount:80000,
            city:"Chandigarh",
            type:"income",
            date:"01/06/2026"
        },

        {
            id:2,
            description:"Rent",
            amount:15000,
            city:"Kharar",
            type:"expense",
            date:"03/06/2026"
        },

        {
            id:3,
            description:"Shopping",
            amount:8000,
            city:"Delhi",
            type:"expense",
            date:"05/06/2026"
        },

        {
            id:4,
            description:"Travel",
            amount:12000,
            city:"Mumbai",
            type:"expense",
            date:"07/06/2026"
        },

        {
            id:5,
            description:"Food",
            amount:4500,
            city:"Bengaluru",
            type:"expense",
            date:"09/06/2026"
        }
    ];

    saveTransactions();
}

// =====================================
// MAIN
// =====================================

function updateDashboard() {

    updateTotals();

    renderTransactions();

    renderLeaderboard();

    renderCityChart();

    renderTrendChart();

    updateSmartInsights();
}

loadDemoData();

updateDashboard();