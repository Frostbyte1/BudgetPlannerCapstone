import { useState } from 'react'
import './App.css'

const BUDGETS_API = 'https://localhost:7012/api/Budgets'

function App() {
  const [budgetName, setBudgetName] = useState('')
  const [income, setIncome] = useState('')
  const [requiredExpenses, setRequiredExpenses] = useState('')
  const [luxuryExpenses, setLuxuryExpenses] = useState('')
  const [message, setMessage] = useState('')

  const totalExpenses =
    Number(requiredExpenses) + Number(luxuryExpenses)

  const remainingMoney = Number(income) - totalExpenses

  async function saveBudget() {
    if (budgetName === '' || income === '') {
      setMessage('Please enter a budget name and monthly income.')
      return
    }

    try {
      const response = await fetch(BUDGETS_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          budgetName: budgetName,
          monthlyIncome: Number(income),
        }),
      })

      if (!response.ok) {
        throw new Error('The budget could not be saved.')
      }

      setMessage('Budget saved successfully!')
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'An unknown error occurred.'
      )
    }
  }

  return (
    <main>
      <h1>Budget Planner</h1>

      <div>
        <label>Budget name: </label>
        <input
          type="text"
          value={budgetName}
          onChange={(event) => setBudgetName(event.target.value)}
        />
      </div>

      <div>
        <label>Monthly income: </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={income}
          onChange={(event) => setIncome(event.target.value)}
        />
      </div>

      <div>
        <label>Required expenses: </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={requiredExpenses}
          onChange={(event) => setRequiredExpenses(event.target.value)}
        />
      </div>

      <div>
        <label>Luxury expenses: </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={luxuryExpenses}
          onChange={(event) => setLuxuryExpenses(event.target.value)}
        />
      </div>

      <button type="button" onClick={saveBudget}>
        Save Budget
      </button>

      <p>{message}</p>

      <hr />

      <p>Total expenses: ${totalExpenses.toFixed(2)}</p>
      <h2>Money remaining: ${remainingMoney.toFixed(2)}</h2>
    </main>
  )
}

export default App