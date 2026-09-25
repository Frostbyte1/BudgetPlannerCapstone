using System;
using System.Collections.Generic;

namespace BudgetProject.Models;

public partial class Budget
{
    public int BudgetId { get; set; }

    public string BudgetName { get; set; } = null!;

    public decimal MonthlyIncome { get; set; }

    public DateTime CreatedDate { get; set; }

    public virtual ICollection<Expense> Expenses { get; set; } = new List<Expense>();
}
