package com.expenseMangementTracker.ExpenseTracker.Controller;
import com.expenseMangementTracker.ExpenseTracker.Model.Expense;
import com.expenseMangementTracker.ExpenseTracker.Service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;


@RestController
@RequestMapping("/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @PostMapping
    public Expense createExpense(@RequestBody Expense expense) {
        return expenseService.createExpense(expense);
    }

    @GetMapping
    public List<Expense> getAllExpenses() {
        return expenseService.getAllExpenses();
    }

    @GetMapping("/{id}")
    public Expense getExpenseById(@PathVariable Long id) {
        return expenseService.getExpenseById(id);
    }

    @PutMapping("/{id}/approve")
    public Expense approveExpense(@PathVariable Long id) {
        return expenseService.updateStatus(id, "APPROVED");
    }

    @PutMapping("/{id}/reject")
    public Expense rejectExpense(@PathVariable Long id) {
        return expenseService.updateStatus(id, "REJECTED");
    }

    @DeleteMapping("/{id}")
    public String deleteExpense(@PathVariable Long id) {
        expenseService.deleteExpense(id);
        return "Expense deleted successfully.";
    }
}