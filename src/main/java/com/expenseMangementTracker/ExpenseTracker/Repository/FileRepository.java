package com.expenseMangementTracker.ExpenseTracker.Repository;
import com.expenseMangementTracker.ExpenseTracker.Model.UploadedFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FileRepository extends JpaRepository<UploadedFile, Long> {
}

