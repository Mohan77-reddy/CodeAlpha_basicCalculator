const historyDisplay = document.getElementById('history');
const outputDisplay = document.getElementById('output');
const buttons = document.querySelector('.buttons');

let currentInput = '';
let calculationHistory = '';
let shouldResetDisplay = false;

// Event listener for screen button clicks
buttons.addEventListener('click', (e) => {
    if (!e.target.matches('button')) return;
    
    const button = e.target;
    const action = button.dataset.action;
    const value = button.value;

    handleInput(action, value);
});

// Event listener for keyboard support
document.addEventListener('keydown', (e) => {
    let key = e.key;

    // Map keyboard keys to calculator actions
    if (key === 'Enter') key = '=';
    if (key === 'Escape') {
        handleInput('clear');
        return;
    }
    if (key === 'Backspace') {
        handleInput('delete');
        return;
    }

    // Determine if key is a number, operator, or action
    if (!isNaN(key) || key === '.') {
        handleInput(null, key);
    } else if (['+', '-', '*', '/', '%'].includes(key)) {
        handleInput('operator', key);
    } else if (key === '=') {
        handleInput('equals');
    }
});

function handleInput(action, value) {
    if (!action) { // Number or decimal point
        if (shouldResetDisplay) {
            currentInput = '';
            shouldResetDisplay = false;
        }
        // Prevent multiple decimals
        if (value === '.' && currentInput.includes('.')) return;
        // Limit digit length to prevent overflow
        if (currentInput.length > 12) return; 
        
        currentInput += value;
        updateDisplay();
        updateRealTimePreview();
    }

    if (action === 'operator') {
        shouldResetDisplay = false;
        const lastChar = currentInput.slice(-1);
        
        // Prevent starting with operators except minus
        if (currentInput === '' && ['+', '*', '/', '%'].includes(value)) return;
        
        // If last character is an operator, replace it with the new one
        if (['+', '-', '*', '/', '%'].includes(lastChar)) {
            currentInput = currentInput.slice(0, -1) + value;
        } else {
            currentInput += value;
        }
        updateDisplay();
    }

    if (action === 'clear') {
        currentInput = '';
        calculationHistory = '';
        updateDisplay('0');
        historyDisplay.textContent = '';
    }

    if (action === 'delete') {
        currentInput = currentInput.toString().slice(0, -1);
        updateDisplay();
        updateRealTimePreview();
    }

    if (action === 'equals') {
        if (currentInput === '') return;
        try {
            // Format string safely for evaluation
            let expression = currentInput;
            
            // Basic sanitization/evaluation safely handled here for basic math
            let result = Function(`"use strict"; return (${expression})`)();
            
            // Format result to avoid huge floating points (e.g., 0.1 + 0.2)
            result = Math.round(result * 100000000) / 100000000;

            calculationHistory = currentInput + ' =';
            currentInput = result.toString();
            
            historyDisplay.textContent = calculationHistory;
            outputDisplay.textContent = currentInput;
            shouldResetDisplay = true;
        } catch (error) {
            outputDisplay.textContent = 'Error';
            currentInput = '';
        }
    }
}

function updateDisplay(customValue) {
    // Replace standard math symbols for user presentation
    let formattedInput = currentInput
        .replace(/\*/g, ' × ')
        .replace(/\//g, ' ÷ ')
        .replace(/\+/g, ' + ')
        .replace(/\-/g, ' − ');

    outputDisplay.textContent = customValue || formattedInput || '0';
}

function updateRealTimePreview() {
    if (currentInput === '') {
        historyDisplay.textContent = '';
        return;
    }
    
    const lastChar = currentInput.slice(-1);
    // Don't evaluate live if expression ends with an operator
    if (['+', '-', '*', '/', '%'].includes(lastChar)) return;

    try {
        let previewResult = Function(`"use strict"; return (${currentInput})`)();
        previewResult = Math.round(previewResult * 10000000) / 10000000;
        
        // Only show live preview if it differs from current string to avoid redundancies
        if(previewResult.toString() !== currentInput) {
             historyDisplay.textContent = previewResult;
        } else {
            historyDisplay.textContent = '';
        }
    } catch (e) {
        // Silently catch incomplete expressions during typing
    }
}