document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const loanAmountInput = document.getElementById('loanAmountInput');
  const loanAmountSlider = document.getElementById('loanAmountSlider');
  
  const interestRateInput = document.getElementById('interestRateInput');
  const interestRateSlider = document.getElementById('interestRateSlider');
  
  const loanTenureInput = document.getElementById('loanTenureInput');
  const loanTenureSlider = document.getElementById('loanTenureSlider');
  
  const emiResult = document.getElementById('emiResult');
  const principalResult = document.getElementById('principalResult');
  const interestResult = document.getElementById('interestResult');
  const totalResult = document.getElementById('totalResult');

  let emiChart;

  // Format currency
  const formatCurrency = (num) => {
    return '₹ ' + Math.round(num).toLocaleString('en-IN');
  };

  // Calculate EMI
  const calculateEMI = () => {
    const P = parseFloat(loanAmountInput.value);
    const R = parseFloat(interestRateInput.value) / 12 / 100; // Monthly interest rate
    const N = parseFloat(loanTenureInput.value) * 12; // Tenure in months

    let emi = 0;
    let totalAmount = 0;
    let totalInterest = 0;

    if (P > 0 && R > 0 && N > 0) {
      // EMI Formula: E = P * r * (1+r)^n / ((1+r)^n - 1)
      emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
      totalAmount = emi * N;
      totalInterest = totalAmount - P;
    } else if (P > 0 && N > 0) {
      // 0% interest case
      emi = P / N;
      totalAmount = P;
      totalInterest = 0;
    }

    // Update DOM
    emiResult.textContent = formatCurrency(emi);
    principalResult.textContent = formatCurrency(P);
    interestResult.textContent = formatCurrency(totalInterest);
    totalResult.textContent = formatCurrency(totalAmount);

    updateChart(P, totalInterest);
  };

  // Sync Input and Slider
  const syncValues = (inputElem, sliderElem) => {
    inputElem.addEventListener('input', () => {
      let val = parseFloat(inputElem.value);
      const min = parseFloat(inputElem.min);
      const max = parseFloat(inputElem.max);
      
      if (val < min) val = min;
      if (val > max) val = max;
      
      sliderElem.value = val;
      calculateEMI();
    });

    sliderElem.addEventListener('input', () => {
      inputElem.value = sliderElem.value;
      calculateEMI();
    });
  };

  // Initialize Chart
  const initChart = () => {
    const ctx = document.getElementById('emiPieChart').getContext('2d');
    emiChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Principal Amount', 'Total Interest'],
        datasets: [{
          data: [1, 1], // Initial dummy data
          backgroundColor: ['#5B2D8E', '#C9A84C'], // Primary Purple, Gold
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // We have a custom legend in HTML
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed !== null) {
                  label += formatCurrency(context.parsed);
                }
                return label;
              }
            }
          }
        },
        cutout: '70%'
      }
    });
  };

  // Update Chart
  const updateChart = (principal, interest) => {
    if (emiChart) {
      emiChart.data.datasets[0].data = [principal, interest];
      emiChart.update();
    }
  };

  // Setup Syncs
  syncValues(loanAmountInput, loanAmountSlider);
  syncValues(interestRateInput, interestRateSlider);
  syncValues(loanTenureInput, loanTenureSlider);

  // Initial Calculation
  initChart();
  calculateEMI();
});
