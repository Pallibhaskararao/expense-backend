package com.expenseMangementTracker.ExpenseTracker.Repository;
import com.expenseMangementTracker.ExpenseTracker.Model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
}
