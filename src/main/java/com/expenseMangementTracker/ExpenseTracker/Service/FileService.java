package com.expenseMangementTracker.ExpenseTracker.Service;

import com.expenseMangementTracker.ExpenseTracker.Model.Expense;
import com.expenseMangementTracker.ExpenseTracker.Model.UploadedFile;
import com.expenseMangementTracker.ExpenseTracker.Repository.ExpenseRepository;
import com.expenseMangementTracker.ExpenseTracker.Repository.FileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class FileService {

    @Autowired
    private FileRepository fileRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    public UploadedFile storeFile(MultipartFile file, Expense expense) throws IOException {
        UploadedFile uploadedFile = new UploadedFile();
        uploadedFile.setFileName(file.getOriginalFilename());
        uploadedFile.setFileType(file.getContentType());
        uploadedFile.setData(file.getBytes());
        uploadedFile.setExpense(expense);
        return fileRepository.save(uploadedFile);
    }

}
