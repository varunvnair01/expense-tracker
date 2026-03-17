package model;

import java.time.LocalDate;

public class Expense {

    private int id;
    private String title;
    private double amount;
    private String category;
    private LocalDate date;

    public Expense(int id, String title, double amount, String category, LocalDate date) {
        this.id = id;
        this.title = title;
        this.amount = amount;
        this.category = category;
        this.date = date;
    }

    public int getId() {
        return id;
    }

    public double getAmount() {
        return amount;
    }

    public String getCategory() {
        return category;
    }

    public LocalDate getDate() {
        return date;
    }

    @Override
    public String toString() {
        return id + " | " + title + " | ₹" + amount + " | " + category + " | " + date;
    }
}
