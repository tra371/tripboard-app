export interface Participant {
  id: string;
  nickname: string;
  email?: string;
}

export interface Activity {
  id: string;
  calendar_id: string;
  participants: Participant[];
}

export interface Expense {
  id: string;
  activity_id: string;
  total_amount: number;
}

export interface ExpensePayment {
  id: string;
  expense_id: string;
  participant: Participant;
  amount_paid: number;
}

export interface ExpenseSplit {
  id: string;
  expense_id: string;
  participant: Participant;
  amount_owed: string;
}

export interface Calendar {
  id: string;
  datetime: Date;
  activities: Activity[];
  expenses: Expense[];
}

export interface Trip {
  id: string;
  title: string;
  description: string;
  datetimes: Calendar[];
}
