using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BudgetProject.Models;
using BudgetProject;

[Route("api/[controller]")]
[ApiController]
public class ExpensesController : ControllerBase
{
    private readonly BudgetPlannerContext _context;
    public ExpensesController(BudgetPlannerContext context)
    {
        _context = context;
    }

    // GET: api/Expense
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Expense>>> GetExpense()
    {
        return await _context.Expenses.ToListAsync();
    }

    // GET: api/Expense/5
    [HttpGet("{expenseid}")]
    public async Task<ActionResult<Expense>> GetExpense(int expenseid)
    {
        var expense = await _context.Expenses.FindAsync(expenseid);

        if (expense == null)
        {
            return NotFound();
        }

        return expense;
    }

    // PUT: api/Expense/5
    // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
    [HttpPut("{expenseid}")]
    public async Task<IActionResult> PutExpense(int? expenseid, Expense expense)
    {
        if (expenseid != expense.ExpenseId)
        {
            return BadRequest();
        }

        _context.Entry(expense).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!ExpenseExists(expenseid))
            {
                return NotFound();
            }
            else
            {
                throw;
            }
        }

        return NoContent();
    }

    // POST: api/Expense
    // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
    [HttpPost]
    public async Task<ActionResult<Expense>> PostExpense(Expense expense)
    {
        _context.Expenses.Add(expense);
        await _context.SaveChangesAsync();

        return CreatedAtAction("GetExpense", new { expenseid = expense.ExpenseId }, expense);
    }

    // DELETE: api/Expense/5
    [HttpDelete("{expenseid}")]
    public async Task<IActionResult> DeleteExpense(int? expenseid)
    {
        var expense = await _context.Expenses.FindAsync(expenseid);
        if (expense == null)
        {
            return NotFound();
        }

        _context.Expenses.Remove(expense);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool ExpenseExists(int? expenseid)
    {
        return _context.Expenses.Any(e => e.ExpenseId == expenseid);
    }
}
