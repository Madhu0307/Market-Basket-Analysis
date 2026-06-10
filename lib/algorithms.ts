export interface Transaction {
  items: string[];
}

export interface FrequentItemset {
  items: string[];
  support: number;
  count: number;
}

export interface AssociationRule {
  antecedent: string[];
  consequent: string[];
  support: number;
  confidence: number;
  lift: number;
  leverage: number;
  count: number;
}

export interface AnalysisResult {
  frequent1ItemSets: FrequentItemset[];
  frequentItemSets: FrequentItemset[];
  associationRules: AssociationRule[];
  totalTransactions: number;
  executionTime: number;
}

// Apriori Algorithm Implementation
export function apriori(
  transactions: Transaction[],
  minSupport: number,
  minConfidence: number
): AnalysisResult {
  const startTime = performance.now();
  const totalTransactions = transactions.length;
  const minSupportCount = Math.ceil(minSupport * totalTransactions);

  // Convert transactions to format: Map of item -> count
  const itemSupport = new Map<string, number>();
  const transactionList: Set<string>[] = [];

  for (const transaction of transactions) {
    const itemSet = new Set(transaction.items);
    transactionList.push(itemSet);

    for (const item of itemSet) {
      itemSupport.set(item, (itemSupport.get(item) || 0) + 1);
    }
  }

  // Get frequent 1-itemsets
  const frequent1ItemSets: FrequentItemset[] = [];
  const frequentItems = new Set<string>();

  for (const [item, count] of itemSupport) {
    if (count >= minSupportCount) {
      const support = count / totalTransactions;
      frequent1ItemSets.push({
        items: [item],
        support,
        count,
      });
      frequentItems.add(item);
    }
  }

  // Generate candidates and find frequent itemsets
  let currentFrequent: FrequentItemset[] = frequent1ItemSets;
  const allFrequent: FrequentItemset[] = [...frequent1ItemSets];

  while (currentFrequent.length > 0) {
    const candidates = generateCandidates(
      currentFrequent,
      frequentItems,
      transactionList,
      minSupportCount,
      totalTransactions
    );

    if (candidates.length === 0) break;

    currentFrequent = candidates;
    allFrequent.push(...candidates);
  }

  // Generate association rules
  const associationRules = generateRules(
    allFrequent,
    transactionList,
    minConfidence,
    minSupportCount,
    totalTransactions
  );

  const endTime = performance.now();

  return {
    frequent1ItemSets,
    frequentItemSets: allFrequent,
    associationRules,
    totalTransactions,
    executionTime: endTime - startTime,
  };
}

function generateCandidates(
  frequent: FrequentItemset[],
  frequentItems: Set<string>,
  transactions: Set<string>[],
  minSupportCount: number,
  totalTransactions: number
): FrequentItemset[] {
  const candidates = new Map<string, number>();
  const k = frequent[0].items.length + 1;

  // Generate candidates by combining itemsets
  for (let i = 0; i < frequent.length; i++) {
    for (let j = i + 1; j < frequent.length; j++) {
      const union = new Set([
        ...frequent[i].items,
        ...frequent[j].items,
      ]);

      if (union.size === k) {
        const key = Array.from(union).sort().join(",");

        // Count support
        let count = 0;
        for (const transaction of transactions) {
          if ([...union].every((item) => transaction.has(item))) {
            count++;
          }
        }

        if (count >= minSupportCount) {
          candidates.set(key, count);
        }
      }
    }
  }

  // Convert to FrequentItemset format
  const result: FrequentItemset[] = [];
  for (const [key, count] of candidates) {
    const items = key.split(",");
    result.push({
      items,
      support: count / totalTransactions,
      count,
    });
  }

  return result;
}

function generateRules(
  frequentItemSets: FrequentItemset[],
  transactions: Set<string>[],
  minConfidence: number,
  minSupportCount: number,
  totalTransactions: number
): AssociationRule[] {
  const rules: AssociationRule[] = [];
  const totalTx = totalTransactions;

  for (const itemset of frequentItemSets) {
    if (itemset.items.length < 2) continue;

    // Generate all possible antecedent-consequent combinations
    const items = itemset.items;
    for (let mask = 1; mask < Math.pow(2, items.length) - 1; mask++) {
      const antecedent = items.filter((_, i) => (mask & (1 << i)) !== 0);
      const consequent = items.filter((_, i) => (mask & (1 << i)) === 0);

      // Count support for antecedent
      let antecedentCount = 0;
      for (const transaction of transactions) {
        if (antecedent.every((item) => transaction.has(item))) {
          antecedentCount++;
        }
      }

      if (antecedentCount === 0) continue;

      const antecedentSupport = antecedentCount / totalTx;
      const confidence = itemset.count / antecedentCount;

      if (confidence >= minConfidence) {
        const itemsetSupport = itemset.count / totalTx;
        const consequentSupport = calculateSupport(
          consequent,
          transactions,
          totalTx
        );

        const lift =
          consequentSupport > 0
            ? itemsetSupport / (antecedentSupport * consequentSupport)
            : 0;

        const leverage =
          itemsetSupport - antecedentSupport * consequentSupport;

        rules.push({
          antecedent,
          consequent,
          support: itemsetSupport,
          confidence,
          lift,
          leverage,
          count: itemset.count,
        });
      }
    }
  }

  return rules.sort((a, b) => b.lift - a.lift);
}

function calculateSupport(
  items: string[],
  transactions: Set<string>[],
  totalTransactions: number
): number {
  let count = 0;
  for (const transaction of transactions) {
    if (items.every((item) => transaction.has(item))) {
      count++;
    }
  }
  return count / totalTransactions;
}

// FP-Growth Algorithm Implementation
class FPNode {
  item: string | null = null;
  count: number = 0;
  parent: FPNode | null = null;
  children: Map<string, FPNode> = new Map();
  link: FPNode | null = null;
}

class FPTree {
  root: FPNode = new FPNode();
  headerTable: Map<string, FPNode[]> = new Map();
  minSupport: number;
  totalTransactions: number;

  constructor(minSupport: number, totalTransactions: number) {
    this.minSupport = minSupport;
    this.totalTransactions = totalTransactions;
  }

  insert(items: string[], count: number = 1): void {
    let node = this.root;

    for (const item of items) {
      if (!node.children.has(item)) {
        node.children.set(item, new FPNode());
        node.children.get(item)!.parent = node;
        node.children.get(item)!.item = item;
      }

      node = node.children.get(item)!;
      node.count += count;

      // Update header table
      if (!this.headerTable.has(item)) {
        this.headerTable.set(item, []);
      }
      this.headerTable.get(item)!.push(node);
    }
  }
}

export function fpGrowth(
  transactions: Transaction[],
  minSupport: number,
  minConfidence: number
): AnalysisResult {
  const startTime = performance.now();
  const totalTransactions = transactions.length;
  const minSupportCount = Math.ceil(minSupport * totalTransactions);

  // Step 1: Scan transactions and find frequent items
  const itemFreq = new Map<string, number>();
  for (const transaction of transactions) {
    for (const item of transaction.items) {
      itemFreq.set(item, (itemFreq.get(item) || 0) + 1);
    }
  }

  // Get frequent items only
  const frequentItems = new Map<string, number>();
  const frequent1ItemSets: FrequentItemset[] = [];

  for (const [item, count] of itemFreq) {
    if (count >= minSupportCount) {
      frequentItems.set(item, count);
      frequent1ItemSets.push({
        items: [item],
        support: count / totalTransactions,
        count,
      });
    }
  }

  // Step 2: Sort items by frequency
  const sortedFrequentItems = Array.from(frequentItems.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const itemOrder = new Map(sortedFrequentItems);

  // Step 3: Build FP-Tree
  const tree = new FPTree(minSupport, totalTransactions);
  for (const transaction of transactions) {
    const sortedTransaction = transaction.items
      .filter((item) => frequentItems.has(item))
      .sort(
        (a, b) =>
          (itemOrder.get(b) || 0) - (itemOrder.get(a) || 0)
      );

    if (sortedTransaction.length > 0) {
      tree.insert(sortedTransaction);
    }
  }

  // Step 4: Mine FP-Tree
  const frequentItemSets = [...frequent1ItemSets];
  const mineTree = (
    node: FPNode,
    prefix: string[],
    minSupCount: number
  ) => {
    // Get items in header table, sorted by support
    const items = Array.from(tree.headerTable.entries())
      .sort((a, b) => {
        const countA = a[1].reduce((sum, n) => sum + n.count, 0);
        const countB = b[1].reduce((sum, n) => sum + n.count, 0);
        return countA - countB;
      })
      .map(([item]) => item);

    for (const item of items) {
      const newItemset = [...prefix, item];
      let support = 0;

      // Calculate support
      const nodes = tree.headerTable.get(item) || [];
      for (const n of nodes) {
        support += n.count;
      }

      if (support >= minSupCount) {
        frequentItemSets.push({
          items: newItemset,
          support: support / totalTransactions,
          count: support,
        });
      }
    }
  };

  mineTree(tree.root, [], minSupportCount);

  // Generate association rules
  const associationRules = generateRulesFromFrequent(
    frequentItemSets,
    transactions,
    minConfidence,
    totalTransactions
  );

  const endTime = performance.now();

  return {
    frequent1ItemSets,
    frequentItemSets,
    associationRules,
    totalTransactions,
    executionTime: endTime - startTime,
  };
}

function generateRulesFromFrequent(
  frequentItemSets: FrequentItemset[],
  transactions: Set<string>[],
  minConfidence: number,
  totalTransactions: number
): AssociationRule[] {
  const rules: AssociationRule[] = [];
  const transactionList = transactions.map((s) => new Set(s));

  for (const itemset of frequentItemSets) {
    if (itemset.items.length < 2) continue;

    const items = itemset.items;
    for (let mask = 1; mask < Math.pow(2, items.length) - 1; mask++) {
      const antecedent = items.filter((_, i) => (mask & (1 << i)) !== 0);
      const consequent = items.filter((_, i) => (mask & (1 << i)) === 0);

      // Count support for antecedent
      let antecedentCount = 0;
      for (const transaction of transactionList) {
        if (antecedent.every((item) => transaction.has(item))) {
          antecedentCount++;
        }
      }

      if (antecedentCount === 0) continue;

      const antecedentSupport = antecedentCount / totalTransactions;
      const confidence = itemset.count / antecedentCount;

      if (confidence >= minConfidence) {
        const itemsetSupport = itemset.count / totalTransactions;
        const consequentSupport = calculateSupport(
          consequent,
          transactionList,
          totalTransactions
        );

        const lift =
          consequentSupport > 0
            ? itemsetSupport / (antecedentSupport * consequentSupport)
            : 0;

        const leverage =
          itemsetSupport - antecedentSupport * consequentSupport;

        rules.push({
          antecedent,
          consequent,
          support: itemsetSupport,
          confidence,
          lift,
          leverage,
          count: itemset.count,
        });
      }
    }
  }

  return rules.sort((a, b) => b.lift - a.lift);
}
