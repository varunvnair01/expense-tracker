package service;

import model.Expense;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.time.LocalDate;

public class ExpenseManager {

    private ArrayList<Expense> expenses = new ArrayList<>();
    private int idCounter = 1;

    public void addExpense(String title, double amount, String category) {
        Expense expense = new Expense(idCounter++, title, amount, category, LocalDate.now());
        expenses.add(expense);
        System.out.println("Expense added successfully.");
    }

    public void viewExpenses() {
        if (expenses.isEmpty()) {
            System.out.println("No expenses found.");
            return;
        }

        for (Expense e : expenses) {
            System.out.println(e);
        }
    }

    public void deleteExpense(int id) {
        boolean found = false;

        for (int i = 0; i < expenses.size(); i++) {
            if (expenses.get(i).getId() == id) {
                expenses.remove(i);
                found = true;
                break;
            }
        }

        if (found)
            System.out.println("Expense deleted.");
        else
            System.out.println("Expense not found.");
    }

    public void showTotal() {
        double total = 0;

        for (Expense e : expenses) {
            total += e.getAmount();
        }

        System.out.println("Total Expense: ₹" + total);
    }

    public void sortByAmount() {
        Collections.sort(expenses, new Comparator<Expense>() {
            @Override
            public int compare(Expense e1, Expense e2) {
                return Double.compare(e1.getAmount(), e2.getAmount());
            }
        });

        System.out.println("Sorted by amount.");
    }

    public ArrayList<Expense> getExpenses() {
        return expenses;
    }
}
