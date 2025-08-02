// Calculation and formatting utilities
function formatCurrency(amount, short = false) {
  if (short && amount >= 1000) {
    return '$' + (amount / 1000).toFixed(1) + 'k';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

function formatPercentage(value) {
  return value.toFixed(1) + '%';
}

function calculateFinancialBreakdown(data) {
  const monthly = data.salary;
  const annual = monthly * 12;
  const taxes = monthly * (data.taxRate / 100);
  const netIncome = monthly - taxes;
  const housing = netIncome * (data.housingBudget / 100);
  const savings = netIncome * (data.savingsRate / 100);
  const food = netIncome * 0.12;
  const transportation = netIncome * 0.15;
  const entertainment = netIncome * 0.08;
  const totalAllocated = housing + savings + food + transportation + entertainment;
  const remaining = Math.max(0, netIncome - totalAllocated);
  return {
    monthly,
    annual,
    taxes,
    netIncome,
    housing,
    savings,
    food,
    transportation,
    entertainment,
    remaining,
    totalAllocated
  };
}

// Dashboard state and logic
const defaultSalaryData = {
  salary: 0,
  taxRate: 22,
  savingsRate: 20,
  housingBudget: 30
};

let currentData = { ...defaultSalaryData };
let calculations = null;

function getSavedSalaryData() {
  try {
    const saved = localStorage.getItem('flossy-data');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return { ...defaultSalaryData };
}

function saveSalaryData(data) {
  localStorage.setItem('flossy-data', JSON.stringify(data));
}

// UI Functions
function updateResults() {
  if (currentData.salary <= 0) {
    document.getElementById('empty-state').style.display = 'block';
    document.getElementById('results-content').style.display = 'none';
    return;
  }

  calculations = calculateFinancialBreakdown(currentData);
  
  document.getElementById('empty-state').style.display = 'none';
  document.getElementById('results-content').style.display = 'block';
  
  updateSummaryCards();
  updateChart();
  updateBreakdownDetails();
  updateInsights();
}

function updateSummaryCards() {
  document.getElementById('gross-amount').textContent = formatCurrency(calculations.monthly);
  document.getElementById('net-amount').textContent = formatCurrency(calculations.netIncome);
  document.getElementById('annual-amount').textContent = formatCurrency(calculations.annual);
}

function updateChart() {
  const categories = [
    { name: 'Taxes', amount: calculations.taxes, color: '#ef4444', shortName: 'Tax' },
    { name: 'Housing', amount: calculations.housing, color: '#f59e0b', shortName: 'House' },
    { name: 'Savings', amount: calculations.savings, color: '#10b981', shortName: 'Save' },
    { name: 'Food', amount: calculations.food, color: '#8b5cf6', shortName: 'Food' },
    { name: 'Transport', amount: calculations.transportation, color: '#06b6d4', shortName: 'Trans' },
    { name: 'Entertainment', amount: calculations.entertainment, color: '#ec4899', shortName: 'Fun' },
    { name: 'Remaining', amount: calculations.remaining, color: '#84cc16', shortName: 'Extra' }
  ];

  const maxAmount = Math.max(...categories.map(cat => cat.amount));
  const chartContainer = document.getElementById('chart-container');
  chartContainer.innerHTML = '';

  categories.forEach((category, index) => {
    const height = maxAmount > 0 ? (category.amount / maxAmount) * 200 : 0;
    const percentage = calculations.netIncome > 0 ? ((category.amount / calculations.netIncome) * 100).toFixed(1) : 0;
    
    const barDiv = document.createElement('div');
    barDiv.className = 'chart-bar';
    barDiv.innerHTML = `
      <div class="chart-bar-value" style="height: ${height}px; background-color: ${category.color}; min-height: ${category.amount > 0 ? '20px' : '0px'}" title="${category.name}: ${formatCurrency(category.amount)} (${percentage}%)">
        <div class="chart-tooltip">${formatCurrency(category.amount, true)}</div>
      </div>
      <div class="chart-bar-label">${category.shortName}</div>
      <div class="chart-bar-percentage">${percentage}%</div>
    `;
    chartContainer.appendChild(barDiv);
  });
}

function updateBreakdownDetails() {
  const categories = [
    {
      name: 'Taxes & Deductions',
      amount: calculations.taxes,
      description: 'Federal, state, and payroll taxes',
      color: '#ef4444'
    },
    {
      name: 'Housing & Utilities',
      amount: calculations.housing,
      description: 'Rent/mortgage, utilities, insurance',
      color: '#f59e0b'
    },
    {
      name: 'Savings & Investments',
      amount: calculations.savings,
      description: 'Emergency fund, retirement, investments',
      color: '#10b981'
    },
    {
      name: 'Food & Dining',
      amount: calculations.food,
      description: 'Groceries, restaurants, meal planning',
      color: '#8b5cf6'
    },
    {
      name: 'Transportation',
      amount: calculations.transportation,
      description: 'Car payment, gas, public transport',
      color: '#06b6d4'
    },
    {
      name: 'Entertainment & Personal',
      amount: calculations.entertainment,
      description: 'Hobbies, subscriptions, personal care',
      color: '#ec4899'
    },
    {
      name: 'Remaining Balance',
      amount: calculations.remaining,
      description: 'Flexible spending money',
      color: '#84cc16'
    }
  ];

  const breakdownContainer = document.getElementById('breakdown-details');
  breakdownContainer.innerHTML = '';

  categories.forEach(category => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'breakdown-item';
    itemDiv.innerHTML = `
      <div class="breakdown-header">
        <div class="breakdown-info">
          <div class="breakdown-color" style="background-color: ${category.color}"></div>
          <span class="breakdown-name">${category.name}</span>
        </div>
        <span class="breakdown-amount">${formatCurrency(category.amount)}</span>
      </div>
      <p class="breakdown-description">${category.description}</p>
    `;
    breakdownContainer.appendChild(itemDiv);
  });
}

function updateInsights() {
  const insights = [];
  
  // Savings rate analysis
  const savingsPercentage = (calculations.savings / calculations.netIncome) * 100;
  if (savingsPercentage >= 20) {
    insights.push({
      type: 'positive',
      title: 'Excellent Savings Rate!',
      content: `You're saving ${savingsPercentage.toFixed(1)}% of your net income. This puts you on track for financial independence. Keep up the great work!`,
      icon: '✓'
    });
  } else if (savingsPercentage >= 10) {
    insights.push({
      type: 'warning',
      title: 'Good Savings, Room to Improve',
      content: `You're saving ${savingsPercentage.toFixed(1)}% of your net income. Consider increasing to 20% for better long-term financial security.`,
      icon: '⚠'
    });
  } else {
    insights.push({
      type: 'negative',
      title: 'Low Savings Rate',
      content: `You're only saving ${savingsPercentage.toFixed(1)}% of your net income. Aim for at least 10-20% to build financial stability.`,
      icon: '⚠'
    });
  }
  
  // Housing cost analysis
  const housingPercentage = (calculations.housing / calculations.netIncome) * 100;
  if (housingPercentage <= 30) {
    insights.push({
      type: 'positive',
      title: 'Housing Budget On Track',
      content: `Your housing costs are ${housingPercentage.toFixed(1)}% of your net income, which is within the recommended 30% limit.`,
      icon: '✓'
    });
  } else {
    insights.push({
      type: 'warning',
      title: 'High Housing Costs',
      content: `Your housing costs are ${housingPercentage.toFixed(1)}% of your net income. Consider reducing to 30% or less for better financial flexibility.`,
      icon: '⚠'
    });
  }
  
  // Emergency fund calculation
  const monthlyExpenses = calculations.totalAllocated;
  const emergencyFund = monthlyExpenses * 6;
  insights.push({
    type: 'positive',
    title: 'Emergency Fund Target',
    content: `Based on your expenses, aim for an emergency fund of ${formatCurrency(emergencyFund)} (6 months of expenses).`,
    icon: '🎯'
  });
  
  // Annual savings projection
  const annualSavings = calculations.savings * 12;
  if (annualSavings > 0) {
    const futureValue = annualSavings * 10 * 1.07; // 7% return over 10 years
    insights.push({
      type: 'positive',
      title: 'Annual Savings Projection',
      content: `At your current rate, you'll save ${formatCurrency(annualSavings)} this year. In 10 years, that could grow to over ${formatCurrency(futureValue)} with 7% investment returns.`,
      icon: '📈'
    });
  }
  
  const insightsContainer = document.getElementById('insights-grid');
  insightsContainer.innerHTML = '';
  
  insights.forEach(insight => {
    const insightDiv = document.createElement('div');
    insightDiv.className = `insight-card ${insight.type}`;
    insightDiv.innerHTML = `
      <div class="insight-header">
        <div class="insight-icon">${insight.icon}</div>
        <div class="insight-content">
          <h4>${insight.title}</h4>
          <p>${insight.content}</p>
        </div>
      </div>
    `;
    insightsContainer.appendChild(insightDiv);
  });
}

// Export functions
function exportReport() {
  const printContent = generatePrintableReport();
  
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(`
      <html>
        <head>
          <title>Flossy|فلوسي - Salary Breakdown Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #1f2937; }
            .header { text-align: center; margin-bottom: 40px; }
            .logo { font-size: 2rem; font-weight: bold; color: #667eea; margin-bottom: 10px; }
            .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
            .summary-item { background: #f9fafb; padding: 20px; border-radius: 8px; text-align: center; }
            .summary-title { font-size: 0.9rem; color: #6b7280; margin-bottom: 5px; }
            .summary-amount { font-size: 1.5rem; font-weight: bold; color: #1f2937; }
            .breakdown { margin-bottom: 30px; }
            .breakdown-item { display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #e5e7eb; }
            .breakdown-label { font-weight: 500; }
            .breakdown-amount { font-weight: 600; }
            .footer { margin-top: 40px; text-align: center; font-size: 0.9rem; color: #6b7280; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  }
}

function generatePrintableReport() {
  const date = new Date().toLocaleDateString();
  
  return `
    <div class="header">
                  <div class="logo">Flossy|فلوسي</div>
      <p>Salary Breakdown Report - ${date}</p>
    </div>
    
    <div class="summary">
      <div class="summary-item">
        <div class="summary-title">Monthly Gross</div>
        <div class="summary-amount">${formatCurrency(calculations.monthly)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-title">Monthly Net</div>
        <div class="summary-amount">${formatCurrency(calculations.netIncome)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-title">Annual Gross</div>
        <div class="summary-amount">${formatCurrency(calculations.annual)}</div>
      </div>
    </div>
    
    <div class="breakdown">
      <h3>Monthly Budget Breakdown</h3>
      <div class="breakdown-item">
        <span class="breakdown-label">Taxes & Deductions</span>
        <span class="breakdown-amount">${formatCurrency(calculations.taxes)}</span>
      </div>
      <div class="breakdown-item">
        <span class="breakdown-label">Housing & Utilities</span>
        <span class="breakdown-amount">${formatCurrency(calculations.housing)}</span>
      </div>
      <div class="breakdown-item">
        <span class="breakdown-label">Savings & Investments</span>
        <span class="breakdown-amount">${formatCurrency(calculations.savings)}</span>
      </div>
      <div class="breakdown-item">
        <span class="breakdown-label">Food & Dining</span>
        <span class="breakdown-amount">${formatCurrency(calculations.food)}</span>
      </div>
      <div class="breakdown-item">
        <span class="breakdown-label">Transportation</span>
        <span class="breakdown-amount">${formatCurrency(calculations.transportation)}</span>
      </div>
      <div class="breakdown-item">
        <span class="breakdown-label">Entertainment & Personal</span>
        <span class="breakdown-amount">${formatCurrency(calculations.entertainment)}</span>
      </div>
      <div class="breakdown-item">
        <span class="breakdown-label">Remaining Balance</span>
        <span class="breakdown-amount">${formatCurrency(calculations.remaining)}</span>
      </div>
    </div>
    
    <div class="footer">
              <p>Generated by Flossy|فلوسي - Smart Salary Calculator</p>
      <p>This report is for informational purposes only and should not be considered financial advice.</p>
    </div>
  `;
}

function shareResults() {
      const shareText = `My Flossy|فلوسي breakdown: Monthly net income ${formatCurrency(calculations.netIncome)} | Savings: ${formatCurrency(calculations.savings)} (${((calculations.savings/calculations.netIncome)*100).toFixed(1)}%) | Housing: ${formatCurrency(calculations.housing)} | Check out Flossy|فلوسي for your own breakdown!`;
  
  if (navigator.share) {
    navigator.share({
      title: 'My Flossy|فلوسي Breakdown',
      text: shareText,
      url: window.location.href
    }).catch(err => {
      console.log('Error sharing:', err);
      copyToClipboard(shareText);
    });
  } else {
    copyToClipboard(shareText);
  }
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    alert('Results copied to clipboard!');
  }).catch(() => {
    alert('Could not copy to clipboard. Please copy manually: ' + text);
  });
}

// Event handlers
function handleSalaryChange() {
  const salary = parseFloat(document.getElementById('salary-input').value) || 0;
  currentData.salary = salary;
  saveSalaryData(currentData);
  updateResults();
}

function handleSettingChange() {
  currentData.taxRate = parseFloat(document.getElementById('tax-rate').value) || 0;
  currentData.savingsRate = parseFloat(document.getElementById('savings-rate').value) || 0;
  currentData.housingBudget = parseFloat(document.getElementById('housing-budget').value) || 0;
  saveSalaryData(currentData);
  updateResults();
}

function handlePresetClick(amount) {
  document.getElementById('salary-input').value = amount;
  currentData.salary = amount;
  saveSalaryData(currentData);
  updateResults();
  updatePresetButtons();
}

function updatePresetButtons() {
  const presetButtons = document.querySelectorAll('.preset-btn');
  presetButtons.forEach(btn => {
    const amount = parseFloat(btn.dataset.amount);
    if (amount === currentData.salary) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// Initialize dashboard
function initDashboard() {
  // Load saved data
  const savedData = getSavedSalaryData();
  currentData = { ...savedData };
  
  // Set form values
  document.getElementById('salary-input').value = currentData.salary;
  document.getElementById('tax-rate').value = currentData.taxRate;
  document.getElementById('savings-rate').value = currentData.savingsRate;
  document.getElementById('housing-budget').value = currentData.housingBudget;
  
  // Add event listeners
  document.getElementById('salary-input').addEventListener('input', handleSalaryChange);
  document.getElementById('tax-rate').addEventListener('input', handleSettingChange);
  document.getElementById('savings-rate').addEventListener('input', handleSettingChange);
  document.getElementById('housing-budget').addEventListener('input', handleSettingChange);
  
  // Add preset button listeners
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const amount = parseFloat(btn.dataset.amount);
      handlePresetClick(amount);
    });
  });
  
  // Initial update
  updateResults();
  updatePresetButtons();
}

// Start the dashboard when page loads
document.addEventListener('DOMContentLoaded', initDashboard);