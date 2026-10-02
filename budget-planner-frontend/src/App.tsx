import { useEffect, useState } from 'react'
import './App.css'

type Budget = {
  budgetId: number
  budgetName: string
  monthlyIncome: number
  createdDate: string
}

type Expense = {
  expenseId: number
  budgetId: number
  expenseName: string
  amount: number
  category: string
}

const BUDGETS_API = 'https://localhost:7012/api/Budgets'
const EXPENSES_API = 'https://localhost:7012/api/Expenses'

function App() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [selectedBudgetId, setSelectedBudgetId] = useState<number | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [expenseName, setExpenseName] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseCategory, setExpenseCategory] =
  useState<'Required' | 'Luxury'>('Required')
  const [budgetName, setBudgetName] = useState('')
  const [income, setIncome] = useState('')
  const [message, setMessage] = useState('')

  const selectedBudget = budgets.find(
  (budget) => budget.budgetId === selectedBudgetId
)

const selectedExpenses = expenses.filter(
  (expense) => expense.budgetId === selectedBudgetId
)

const requiredTotal = selectedExpenses
  .filter((expense) => expense.category === 'Required')
  .reduce((total, expense) => total + Number(expense.amount), 0)

const luxuryTotal = selectedExpenses
  .filter((expense) => expense.category === 'Luxury')
  .reduce((total, expense) => total + Number(expense.amount), 0)

const totalExpenses = requiredTotal + luxuryTotal

const remainingMoney =
  (selectedBudget?.monthlyIncome ?? 0) - totalExpenses

  useEffect(() => {
    getBudgets()
    getExpenses()
  }, [])

  async function getBudgets() {
    try {
      const response = await fetch(BUDGETS_API)
      if (!response.ok) {
        throw new Error('Failed to fetch budgets.')
      }
      const data = await response.json()
      setBudgets(data)
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'An unknown error occurred.'
      )
    }
  }

  async function getExpenses() {
    try {
      const response = await fetch(EXPENSES_API)
      if (!response.ok) {
        throw new Error('Failed to fetch expenses.')
      }
      const data = await response.json()
      setExpenses(data)
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'An unknown error occurred.'
      )
    }
  }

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
      await getBudgets()
      setMessage('Budget saved successfully!')
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'An unknown error occurred.'
      )
    }
  }

  async function saveExpense() {
    if (selectedBudgetId === null) {
      setMessage('Please select a budget first.')
      return
    }

    if (expenseName.trim() === '' || expenseAmount === '') {
      setMessage('Please enter an expense name and amount.')
      return
    }

const amount = Number(expenseAmount)

if (!Number.isFinite(amount) || amount <= 0) {
  setMessage('Please enter a valid expense amount.')
  return
}

try {
  const response = await fetch(EXPENSES_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      budgetId: selectedBudgetId,
      expenseName: expenseName,
      amount: amount,
      category: expenseCategory,
    })
  })

 if (!response.ok) {
  throw new Error('The expense could not be saved.')
}

await getExpenses()

setExpenseName('')
setExpenseAmount('')
setExpenseCategory('Required')
setMessage('Expense saved successfully!')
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

      

      <button type="button" onClick={saveBudget}>
        Save Budget
      </button>

      <p>{message}</p>

      <h2>Saved Budgets</h2>

      {budgets.length === 0 ? (
        <p>No budgets saved.</p>
      ) : (
        <ul>
          {budgets.map((budget) => (
            <li key={budget.budgetId}>
             {budget.budgetName} — Monthly income: $
        {budget.monthlyIncome.toFixed(2)}

        <button type="button" onClick={() => setSelectedBudgetId(budget.budgetId)}>
          Select
        </button> 
            </li>
          ))}
        </ul>
      )}
    
{selectedBudgetId !== null && (
  <>
    <p>Selected budget ID: {selectedBudgetId}</p>

    <section>
      <h2>Add Expense</h2>

      <div>
        
        <label>Expense name: </label>
        <input
          type="text"
          value={expenseName}
          onChange={(event) => setExpenseName(event.target.value)}
        />
      </div>

    

      <div>
        <label>Amount: </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={expenseAmount}
          onChange={(event) => setExpenseAmount(event.target.value)}
        />
      </div>

      <div>
        <label>Category: </label>
        <select
          value={expenseCategory}
          onChange={(event) =>
            setExpenseCategory(
              event.target.value as 'Required' | 'Luxury'
            )
          }
        >
          <option value="Required">Required</option>
          <option value="Luxury">Luxury</option>
        </select>
      </div>

     <button type="button" onClick={saveExpense}>
  Add Expense
</button>

<h3>Saved Expenses</h3>

{selectedExpenses.length === 0 ? (
  <p>No expenses saved for this budget.</p>
) : (
  <ul>
    {selectedExpenses.map((expense) => (
      <li key={expense.expenseId}>
        {expense.expenseName} — ${expense.amount.toFixed(2)} —{' '}
        {expense.category}
      </li>
    ))}
  </ul>
)}     

    </section>
  </>
)}

<hr />

{selectedBudget === undefined ? (
  <p>Select a budget to view its summary.</p>
) : (
  <section>
    <h2>Budget Summary</h2>

    <p>Budget: {selectedBudget.budgetName}</p>
    <p>Monthly income: ${selectedBudget.monthlyIncome.toFixed(2)}</p>
    <p>Required expenses: ${requiredTotal.toFixed(2)}</p>
    <p>Luxury expenses: ${luxuryTotal.toFixed(2)}</p>
    <p>Total expenses: ${totalExpenses.toFixed(2)}</p>

    <h2>Money remaining: ${remainingMoney.toFixed(2)}</h2>
  </section>
)}
</main>
)
}

export default App