import { useState } from 'react'
import SummaryCards from './SummaryCards.jsx'
import TransactionForm from './TransactionForm.jsx'
import TransactionList from './TransactionList.jsx'
import './App.css'

function DeleteConfirmModal({ idToConfirm, onConfirm, onCancel, className = "" }) {
  if (!idToConfirm) return null;

  return (
    <div className={`delete-confirm-overlay fade-in ${className}`} onClick={onCancel}>
      <div className="delete-confirm-box" onClick={(e) => e.stopPropagation()}>
        <div className="delete-confirm-icon">
          <span className="trash-icon">🗑️</span>
        </div>
        <p className="delete-confirm-message">
          Are you sure you want to delete this transaction?
        </p>
        <div className="delete-confirm-actions">
          <button className="delete-confirm-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="delete-confirm-delete" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [transactions, setTransactions] = useState([
    { id: 1, description: "Salary", amount: 5000, type: "income", category: "salary", date: "2025-01-01" },
    { id: 2, description: "Rent", amount: 1200, type: "expense", category: "housing", date: "2025-01-02" },
    { id: 3, description: "Groceries", amount: 150, type: "expense", category: "food", date: "2025-01-03" },
    { id: 4, description: "Freelance Work", amount: 800, type: "expense", category: "salary", date: "2025-01-05" },
    { id: 5, description: "Electric Bill", amount: 95, type: "expense", category: "utilities", date: "2025-01-06" },
    { id: 6, description: "Dinner Out", amount: 65, type: "expense", category: "food", date: "2025-01-07" },
    { id: 7, description: "Gas", amount: 45, type: "expense", category: "transport", date: "2025-01-08" },
    { id: 8, description: "Netflix", amount: 15, type: "expense", category: "entertainment", date: "2025-01-10" },
  ]);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("food");
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  return (
    <div className="app">
      <h1>Finance Tracker</h1>
      <p className="subtitle">Track your income and expenses</p>

      <SummaryCards transactions={transactions} />

      <TransactionForm
        description={description}
        setDescription={setDescription}
        amount={amount}
        setAmount={setAmount}
        type={type}
        setType={setType}
        category={category}
        setCategory={setCategory}
        filterType={filterType}
        setFilterType={setFilterType}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        onAddTransaction={(transaction) => setTransactions([...transactions, transaction])}
      />

      <TransactionList
        transactions={transactions}
        filterType={filterType}
        filterCategory={filterCategory}
        onConfirmDelete={(id) => {
          setShowDeleteConfirm(true);
          setIdToDelete(id);
        }}
        onConfirmDeleteWithId={(id) => setIdToDelete(id)}
      />

      {showDeleteConfirm && idToDelete !== null && (
        <DeleteConfirmModal
          idToConfirm={idToDelete}
          onConfirm={() => {
            setTransactions(transactions.filter(t => t.id !== idToDelete));
            setShowDeleteConfirm(false);
            setIdToDelete(null);
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}

export default App
