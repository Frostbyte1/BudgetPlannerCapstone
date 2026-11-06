using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BudgetProject.Models;
using BudgetProject;

[Route("api/[controller]")]
[ApiController]
public class BudgetsController : ControllerBase
{
    private readonly BudgetPlannerContext _context;
    public BudgetsController(BudgetPlannerContext context)
    {
        _context = context;
    }

    // GET: api/Budget
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Budget>>> GetBudget()
    {
        return await _context.Budgets.ToListAsync();
    }

    // GET: api/Budget/5
    [HttpGet("{budgetid}")]
    public async Task<ActionResult<Budget>> GetBudget(int budgetid)
    {
        var budget = await _context.Budgets.FindAsync(budgetid);

        if (budget == null)
        {
            return NotFound();
        }

        return budget;
    }

    // PUT: api/Budget/5
    // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
    [HttpPut("{budgetid}")]
    public async Task<IActionResult> PutBudget(int? budgetid, Budget budget)
    {
        if (budgetid != budget.BudgetId)
        {
            return BadRequest();
        }

        _context.Entry(budget).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!BudgetExists(budgetid))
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

    // POST: api/Budget
    // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
    [HttpPost]
    public async Task<ActionResult<Budget>> PostBudget(Budget budget)
    {
        _context.Budgets.Add(budget);
        await _context.SaveChangesAsync();

        return CreatedAtAction("GetBudget", new { budgetid = budget.BudgetId }, budget);
    }

    // DELETE: api/Budgets/5
    [HttpDelete("{budgetid}")]
    public async Task<IActionResult> DeleteBudget(int budgetid)
    {
        var budget = await _context.Budgets.FindAsync(budgetid);

        if (budget == null)
        {
            return NotFound();
        }

        var expenses = await _context.Expenses
            .Where(expense => expense.BudgetId == budgetid)
            .ToListAsync();

        _context.Expenses.RemoveRange(expenses);
        _context.Budgets.Remove(budget);

        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool BudgetExists(int? budgetid)
    {
        return _context.Budgets.Any(e => e.BudgetId == budgetid);
    }
}
