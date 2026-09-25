using System;
using System.Collections.Generic;

namespace BudgetProject.Models;

public partial class Expense
{
    public int ExpenseId { get; set; }

    public int BudgetId { get; set; }

    public string ExpenseName { get; set; } = null!;

    public decimal Amount { get; set; }

    public string Category { get; set; } = null!;

    public virtual Budget Budget { get; set; } = null!;
}
