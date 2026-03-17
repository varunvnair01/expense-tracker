package util;

import model.Expense;
import java.io.FileWriter;
import java.io.PrintWriter;
import java.util.ArrayList;

public class FileHandler {

    public static void saveToFile(ArrayList<Expense> expenses) {

        try {
            PrintWriter writer = new PrintWriter(new FileWriter("expenses.txt"));

            for (Expense e : expenses) {
                writer.println(e);
            }

            writer.close();
            System.out.println("Data saved to expenses.txt");

        } catch (Exception e) {
            System.out.println("Error saving file.");
        }
    }
}
