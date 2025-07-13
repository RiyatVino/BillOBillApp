import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxRbBU8TwgacXFzfF0BHikRylZOoST12vb4OkZx2SC4gX7wrfOkoRJN1qwubEeORW_HlQ/exec';

export default function AdminView() {
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showIncomeForm, setShowIncomeForm] = useState(false);

  const [expense, setExpense] = useState({
    handler: '',
    description: '',
    amount: '',
    billAvailable: '',
    date: '',
  });

  const [income, setIncome] = useState({
    owner: '',
    amountPaid: '',
    date: '',
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (type: 'expense' | 'income') => {
    setLoading(true);
    const payload =
      type === 'expense'
        ? { type: 'Expenses', ...expense }
        : { type: 'Incomes', ...income };
      console.log(payload)
    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        redirect: "follow",
        body: JSON.stringify(payload),
        headers: { 'Content-Type': "text/plain;charset=utf-8" },
      })
      .then(response => response.text())
      .then(result => {
        const res = JSON.parse(result);
        console.log(res);
      })
      .then(res => res.json())
      .then(data => console.log("Success:", data))
      .catch(err => console.error("Error:", err));
      

      if (!response.ok) throw new Error('Server error');

      Alert.alert('Success', `${type === 'expense' ? 'Expense' : 'Income'} saved!`);
      setExpense({ handler: '', description: '', amount: '', billAvailable: '', date: '' });
      setIncome({ owner: '', amountPaid: '', date: '' });
    } catch (err) {
      Alert.alert('Error', 'Failed to submit data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Admin Panel</Text>

      {/* Toggle Buttons */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleButton, showExpenseForm && styles.activeToggle]}
          onPress={() => {
            setShowExpenseForm(!showExpenseForm);
            setShowIncomeForm(false);
          }}
        >
          <Text style={styles.toggleText}>Add Expense</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.toggleButton, showIncomeForm && styles.activeToggle]}
          onPress={() => {
            setShowIncomeForm(!showIncomeForm);
            setShowExpenseForm(false);
          }}
        >
          <Text style={styles.toggleText}>Add Income</Text>
        </TouchableOpacity>
      </View>

      {/* Expense Form */}
      {showExpenseForm && (
        <View style={styles.formContainer}>
          <TextInput
            placeholder="Handler"
            value={expense.handler}
            onChangeText={(text) => setExpense({ ...expense, handler: text })}
            style={styles.input}
          />
          <TextInput
            placeholder="Description"
            value={expense.description}
            onChangeText={(text) => setExpense({ ...expense, description: text })}
            style={styles.input}
          />
          <TextInput
            placeholder="Amount"
            keyboardType="numeric"
            value={expense.amount}
            onChangeText={(text) => setExpense({ ...expense, amount: text })}
            style={styles.input}
          />
          <TextInput
            placeholder="Bill Available (Yes/No)"
            value={expense.billAvailable}
            onChangeText={(text) => setExpense({ ...expense, billAvailable: text })}
            style={styles.input}
          />
          <TextInput
            placeholder="Date (e.g., 2025-07-11)"
            value={expense.date}
            onChangeText={(text) => setExpense({ ...expense, date: text })}
            style={styles.input}
          />
          <TouchableOpacity style={styles.submitButton} onPress={() => handleSubmit('expense')}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Expense</Text>}
          </TouchableOpacity>
        </View>
      )}

      {/* Income Form */}
      {showIncomeForm && (
        <View style={styles.formContainer}>
          <TextInput
            placeholder="Owner"
            value={income.owner}
            onChangeText={(text) => setIncome({ ...income, owner: text })}
            style={styles.input}
          />
          <TextInput
            placeholder="Amount Paid"
            keyboardType="numeric"
            value={income.amountPaid}
            onChangeText={(text) => setIncome({ ...income, amountPaid: text })}
            style={styles.input}
          />
          <TextInput
            placeholder="Date (e.g., 2025-07-11)"
            value={income.date}
            onChangeText={(text) => setIncome({ ...income, date: text })}
            style={styles.input}
          />
          <TouchableOpacity style={styles.submitButton} onPress={() => handleSubmit('income')}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Income</Text>}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f0f4f8',
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  toggleButton: {
    backgroundColor: '#ccc',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: '#4caf50',
  },
  toggleText: {
    color: '#fff',
    fontWeight: '600',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    marginBottom: 20,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#2196f3',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
