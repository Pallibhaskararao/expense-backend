package com.expenseMangementTracker.ExpenseTracker.Service;
import com.expenseMangementTracker.ExpenseTracker.Model.Expense;
import com.expenseMangementTracker.ExpenseTracker.Repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;


@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Transactional
    public Expense createExpense(Expense expense) {
        expense.setStatus("PENDING");
        expense.setSubmittedDate(LocalDate.now());
        return expenseRepository.save(expense);
    }

    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    public Expense getExpenseById(Long id) {
        return expenseRepository.findById(id).orElse(null);
    }

    public Expense updateStatus(Long id, String status) {
        Expense expense = expenseRepository.findById(id).orElse(null);
        if (expense != null) {
            expense.setStatus(status);
            if (status.equals("APPROVED") || status.equals("REJECTED")) {
                expense.setApprovedDate(LocalDate.now());
            }
            return expenseRepository.save(expense);
        }
        return null;
    }

    public void deleteExpense(Long id) {
        expenseRepository.deleteById(id);
    }
}
