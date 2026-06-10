import { Transaction } from "./algorithms";

export const SAMPLE_PRODUCTS = [
  // Grocery items
  "Milk",
  "Bread",
  "Eggs",
  "Cheese",
  "Butter",
  "Yogurt",
  "Apples",
  "Bananas",
  "Oranges",
  "Tomatoes",
  "Lettuce",
  "Carrots",
  "Potatoes",
  "Onions",
  "Chicken",
  "Ground Beef",
  "Salmon",
  "Rice",
  "Pasta",
  "Cereal",
  "Coffee",
  "Tea",
  "Juice",
  "Soda",
  "Chips",
  "Cookies",
  "Chocolate",
  "Olive Oil",
  "Flour",
  "Sugar",
  // Electronics
  "Laptop",
  "Mouse",
  "Keyboard",
  "Monitor",
  "USB Cable",
  "HDMI Cable",
  "Phone Charger",
  "Power Bank",
  "Headphones",
  "Speaker",
  // Clothing
  "T-Shirt",
  "Jeans",
  "Shoes",
  "Socks",
  "Jacket",
];

// Predefined association patterns for realistic data
const ASSOCIATION_PATTERNS = [
  // Grocery patterns
  ["Milk", "Bread"],
  ["Cheese", "Milk"],
  ["Eggs", "Milk"],
  ["Butter", "Bread"],
  ["Apples", "Oranges"],
  ["Tomatoes", "Lettuce"],
  ["Carrots", "Potatoes"],
  ["Chicken", "Rice"],
  ["Pasta", "Tomatoes"],
  ["Bread", "Butter", "Cheese"],
  ["Coffee", "Milk"],
  ["Tea", "Sugar"],
  ["Eggs", "Bacon"],
  ["Potatoes", "Onions"],
  // Electronics patterns
  ["Laptop", "Mouse"],
  ["Laptop", "Keyboard"],
  ["Monitor", "HDMI Cable"],
  ["Phone Charger", "USB Cable"],
  ["Headphones", "Phone"],
  ["Speaker", "USB Cable"],
  // Clothing patterns
  ["Jeans", "T-Shirt"],
  ["Shoes", "Socks"],
  ["Jacket", "Jeans"],
];

export function generateSampleData(
  numTransactions: number = 1000
): Transaction[] {
  const transactions: Transaction[] = [];

  for (let i = 0; i < numTransactions; i++) {
    const items = new Set<string>();

    // Randomly decide if this transaction will follow an association pattern
    if (Math.random() < 0.6) {
      // 60% chance to follow a pattern
      const pattern =
        ASSOCIATION_PATTERNS[
          Math.floor(Math.random() * ASSOCIATION_PATTERNS.length)
        ];
      pattern.forEach((item) => items.add(item));

      // 40% chance to add one more random item
      if (Math.random() < 0.4) {
        const randomItem =
          SAMPLE_PRODUCTS[
            Math.floor(Math.random() * SAMPLE_PRODUCTS.length)
          ];
        items.add(randomItem);
      }
    } else {
      // Random items
      const itemCount = Math.floor(Math.random() * 5) + 1;
      for (let j = 0; j < itemCount; j++) {
        const randomItem =
          SAMPLE_PRODUCTS[
            Math.floor(Math.random() * SAMPLE_PRODUCTS.length)
          ];
        items.add(randomItem);
      }
    }

    if (items.size > 0) {
      transactions.push({
        items: Array.from(items),
      });
    }
  }

  return transactions;
}

export function parseCSV(csvText: string): Transaction[] {
  const lines = csvText.split("\n").filter((line) => line.trim());
  const transactions: Transaction[] = [];

  // Try to detect format - if first line has multiple items separated by comma, item per line
  // Otherwise assume one item per line in a transaction

  let currentTransaction: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      if (currentTransaction.length > 0) {
        transactions.push({ items: currentTransaction });
        currentTransaction = [];
      }
      continue;
    }

    // Split by comma and clean up items
    const items = line
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (items.length === 1) {
      // Single item
      currentTransaction.push(items[0]);
    } else {
      // Multiple items in one line
      if (currentTransaction.length > 0) {
        transactions.push({ items: currentTransaction });
        currentTransaction = [];
      }
      transactions.push({ items });
    }
  }

  // Don't forget the last transaction
  if (currentTransaction.length > 0) {
    transactions.push({ items: currentTransaction });
  }

  return transactions;
}

export function validateCSV(csvText: string): {
  valid: boolean;
  error?: string;
} {
  if (!csvText || csvText.trim().length === 0) {
    return { valid: false, error: "CSV is empty" };
  }

  const lines = csvText
    .split("\n")
    .filter((line) => line.trim())
    .filter((line) => !line.startsWith("#"));
  if (lines.length === 0) {
    return { valid: false, error: "No valid data in CSV" };
  }

  return { valid: true };
}
