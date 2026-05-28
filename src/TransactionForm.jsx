const categories = ["food", "housing", "utilities", "transport", "entertainment", "salary", "other"];

function TransactionForm({
  description,
  setDescription,
  amount,
  setAmount,
  type,
  setType,
  category,
  setCategory,
  filterType,
  setFilterType,
  filterCategory,
  setFilterCategory,
  onAddTransaction,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim() || !amount) return;

    const newTransaction = {
      id: Date.now(),
      description: description.trim(),
      amount: parseFloat(amount),
      type,
      category,
      date: new Date().toISOString().split('T')[0],
    };

    onAddTransaction(newTransaction);
    setDescription("");
    setAmount("");
    setType("expense");
    setCategory("food");
  };

  const handleFilterTypeChange = (e) => {
    setFilterType(e.target.value);
  };

  const handleFilterCategoryChange = (e) => {
    setFilterCategory(e.target.value);
  };

  return (
    <div className="add-transaction">
      <h2>Add Transaction</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="food">food</option>
          <option value="housing">housing</option>
          <option value="utilities">utilities</option>
          <option value="transport">transport</option>
          <option value="entertainment">entertainment</option>
          <option value="salary">salary</option>
          <option value="other">other</option>
        </select>
        <button type="submit">Add</button>
      </form>
      <div className="filters">
        <select value={filterType} onChange={handleFilterTypeChange}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filterCategory} onChange={handleFilterCategoryChange}>
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default TransactionForm;
