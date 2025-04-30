package com.expenseMangementTracker.ExpenseTracker.Repository;
import com.expenseMangementTracker.ExpenseTracker.Model.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
        Optional<Role> findByName(String name);
}