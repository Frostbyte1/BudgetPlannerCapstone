import { useEffect, useState } from 'react'
import './App.css'

//Defines the types for Budget and Expense objects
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

//These are the API endpoints for budgets and expenses
const BUDGETS_API = 'https://localhost:7012/api/Budgets'
const EXPENSES_API = 'https://localhost:7012/api/Expenses'

function App() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [selectedBudgetId, setSelectedBudgetId] = useState<number | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [expenseName, setExpenseName] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [editingExpenseId, setEditingExpenseId] =
  useState<number | null>(null)
  const [expenseCategory, setExpenseCategory] =
  useState<'Required' | 'Luxury'>('Required')
  const [budgetName, setBudgetName] = useState('')
  const [income, setIncome] = useState('')
  const [editingBudgetId, setEditingBudgetId] =
  useState<number | null>(null)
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
  const name = budgetName.trim()
  const monthlyIncome = Number(income)

  if (name === '' || income.trim() === '') {
    setMessage('Please enter a budget name and monthly income.')
    return
  }

  if (!Number.isFinite(monthlyIncome) || monthlyIncome < 0) {
    setMessage('Please enter a valid income of zero or more.')
    return
  }

  const isEditing = editingBudgetId !== null
  const existingBudget = budgets.find(
    (budget) => budget.budgetId === editingBudgetId
  )

  if (isEditing && !existingBudget) {
    setMessage('That budget could not be found. Cancel and select it again.')
    return
  }

  try {
    if (existingBudget) {
      const updatedBudget: Budget = {
        ...existingBudget,
        budgetName: name,
        monthlyIncome: monthlyIncome,
      }

      const response = await fetch(
        `${BUDGETS_API}/${existingBudget.budgetId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedBudget),
        }
      )

      if (!response.ok) {
        throw new Error('The budget could not be updated.')
      }

      setBudgets((currentBudgets) =>
        currentBudgets.map((budget) =>
          budget.budgetId === updatedBudget.budgetId
            ? updatedBudget
            : budget
        )
      )
    } else {
      const response = await fetch(BUDGETS_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          budgetName: name,
          monthlyIncome: monthlyIncome,
        }),
      })

      if (!response.ok) {
        throw new Error('The budget could not be saved.')
      }

      const savedBudget: Budget = await response.json()

      setBudgets((currentBudgets) => [
        ...currentBudgets,
        savedBudget,
      ])
    }

    cancelEditingBudget()

    setMessage(
      isEditing
        ? 'Budget updated successfully!'
        : 'Budget saved successfully!'
    )
  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : 'An unknown error occurred.'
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

  const isEditing = editingExpenseId !== null

  const expenseToSave = {
    budgetId: selectedBudgetId,
    expenseName: expenseName.trim(),
    amount: amount,
    category: expenseCategory,
    ...(isEditing ? { expenseId: editingExpenseId } : {}),
  }

  try {
    const response = await fetch(
      isEditing
        ? `${EXPENSES_API}/${editingExpenseId}`
        : EXPENSES_API,
      {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(expenseToSave),
      }
    )

    if (!response.ok) {
      throw new Error('The expense could not be saved.')
    }

    // Update the displayed record after a successful edit.
    if (isEditing) {
      setExpenses((currentExpenses) =>
        currentExpenses.map((expense) =>
          expense.expenseId === editingExpenseId
            ? { ...expense, ...expenseToSave, expenseId: expense.expenseId }
            : expense
        )
      )
    } else {
      const savedExpense: Expense = await response.json()
      setExpenses((currentExpenses) => [
        ...currentExpenses,
        savedExpense,
      ])
    }

    cancelEditingExpense()
    setMessage(
      isEditing
        ? 'Expense updated successfully!'
        : 'Expense saved successfully!'
    )
  } catch (error) {
    setMessage(
      error instanceof Error ? error.message : 'An unknown error occurred.'
    )
  }
}

async function deleteExpense(expenseId: number, expenseName: string) {
  const confirmed = window.confirm(
    `Delete "${expenseName}"? This cannot be undone.`
  )

  if (!confirmed) {
    return
  }

  try {
    const response = await fetch(`${EXPENSES_API}/${expenseId}`, {
      method: 'DELETE',
    })

    if (!response.ok) {
      throw new Error('The expense could not be deleted.')
    }

    if (editingExpenseId === expenseId) {
  cancelEditingExpense()
}

    await getExpenses()
    setMessage('Expense deleted successfully!')
  } catch (error) {
    setMessage(
      error instanceof Error ? error.message : 'An unknown error occurred.'
    )
  }
}

async function deleteBudget(
  budgetId: number,
  budgetName: string
) {
  const confirmed = window.confirm(
    `Delete "${budgetName}" and all its expenses? This cannot be undone.`
  )

  if (!confirmed) {
    return
  }

  try {
    const response = await fetch(
      `${BUDGETS_API}/${budgetId}`,
      {
        method: 'DELETE',
      }
    )

    if (!response.ok) {
      throw new Error('The budget could not be deleted.')
    }

    if (editingBudgetId === budgetId) {
      cancelEditingBudget()
    }

    if (selectedBudgetId === budgetId) {
      cancelEditingExpense()
    }

    setSelectedBudgetId((currentId) =>
      currentId === budgetId ? null : currentId
    )

    setBudgets((currentBudgets) =>
      currentBudgets.filter(
        (budget) => budget.budgetId !== budgetId
      )
    )

    setExpenses((currentExpenses) =>
      currentExpenses.filter(
        (expense) => expense.budgetId !== budgetId
      )
    )

    setMessage('Budget and its expenses deleted successfully!')
  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : 'An unknown error occurred.'
    )
  }
}

function startEditingExpense(expense: Expense) {
  setEditingExpenseId(expense.expenseId)
  setExpenseName(expense.expenseName)
  setExpenseAmount(String(expense.amount))
  setExpenseCategory(
    expense.category === 'Luxury' ? 'Luxury' : 'Required'
  )
  setMessage('')
}

function cancelEditingExpense() {
  setEditingExpenseId(null)
  setExpenseName('')
  setExpenseAmount('')
  setExpenseCategory('Required')
}

function startEditingBudget(budget: Budget) {
  setEditingBudgetId(budget.budgetId)
  setBudgetName(budget.budgetName)
  setIncome(String(budget.monthlyIncome))
  setMessage('')
}

function cancelEditingBudget() {
  setEditingBudgetId(null)
  setBudgetName('')
  setIncome('')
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
  {editingBudgetId === null ? 'Save Budget' : 'Save Changes'}
</button>

{editingBudgetId !== null && (
  <button type="button" onClick={cancelEditingBudget}>
    Cancel
  </button>
)}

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

       <button
  type="button"
  onClick={() => {
    cancelEditingExpense()
    setSelectedBudgetId(budget.budgetId)
    setMessage('')
  }}
>
  Select
</button>
<button
  type="button"
  onClick={() => startEditingBudget(budget)}
>
  Edit
</button>
        <button type="button" onClick={() => deleteBudget(budget.budgetId, budget.budgetName)}>
          Delete
        </button>
            </li>
          ))}
        </ul>
      )}
    
{selectedBudgetId !== null && (
  <>
    <p>Selected budget ID: {selectedBudgetId}</p>

    <section>
      <h2>{editingExpenseId === null ? 'Add Expense' : 'Edit Expense'}</h2>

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
  {editingExpenseId === null ? 'Add Expense' : 'Save Changes'}
</button>

{editingExpenseId !== null && (
  <button type="button" onClick={cancelEditingExpense}>
    Cancel
  </button>
)}

<h3>Saved Expenses</h3>

{selectedExpenses.length === 0 ? (
  <p>No expenses saved for this budget.</p>
) : (
  <ul>
    {selectedExpenses.map((expense) => (
      <li key={expense.expenseId}>
        {expense.expenseName} — ${expense.amount.toFixed(2)} —{' '}
        {expense.category}

<button
  type="button"
  onClick={() => startEditingExpense(expense)}
>
  Edit
</button>

<button
  type="button"
  onClick={() => deleteExpense(expense.expenseId, expense.expenseName)}
>
  Delete
</button>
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