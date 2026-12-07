import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 9 Commerce (2026-12-07): UP Board Commerce (वाणिज्य), CBSE Elements of Business and Book Keeping, and ICSE
 * Commercial Studies share the basics of business, trade and book-keeping; ICSE-only topics are tagged i.
 */
const F = facts("ix-commerce", `
# Introduction to Commerce and Business
What is business? | An economic activity of producing or buying and selling goods and services regularly for profit | Any activity done for pleasure; Working for a salary; Charity work
What are the three kinds of economic activities? | Business, profession and employment | Trade, aid and charity; Buying, selling and saving; Farming, fishing and mining
What is a profession? | An occupation needing specialised knowledge and training, such as a doctor or lawyer | Working for a wage; Selling goods; A hobby
What is employment? | Working for others in return for a salary or wage | Running one's own shop; A profession; Charity
What does commerce include? | Trade and the aids to trade | Only manufacturing; Only farming; Only banking
What is industry? | The activity of producing or processing goods | Selling goods only; Providing insurance; Transport
What is the main objective of business? | Earning profit by satisfying customers' needs | Paying taxes; Avoiding risk completely; Doing charity
What is business risk? | The chance of loss due to uncertain events | Guaranteed profit; A type of tax; A bank loan
Which industry extracts goods from nature, such as mining? | Extractive industry | Manufacturing industry; Construction industry; Genetic industry
Which industry rears plants and animals for sale, such as a poultry farm? | Genetic industry | Extractive industry; Construction industry; Service industry
# Trade and Aids to Trade
What is trade? | The buying and selling of goods and services | Producing goods; Storing goods; Advertising goods
What is home (internal) trade? | Trade within the boundaries of a country | Trade between countries; Trade by post only; Barter trade
What is foreign (external) trade? | Trade between two or more countries | Trade within a state; Retail trade; Wholesale trade
What is entrepot trade? | Importing goods to re-export them to another country | Selling to local shops; Trade within a city; Home trade
Who is a wholesaler? | A trader who buys in large quantities from producers and sells to retailers | A trader who sells to consumers in small quantities; A producer; A bank
Who is a retailer? | A trader who sells goods in small quantities to final consumers | A producer; A trader who sells only to wholesalers; An importer
Which aid to trade removes the hindrance of place? | Transport | Warehousing; Banking; Insurance
Which aid to trade removes the hindrance of time? | Warehousing | Transport; Advertising; Banking
Which aid to trade removes the hindrance of finance? | Banking | Insurance; Transport; Advertising
Which aid to trade removes the hindrance of risk? | Insurance | Banking; Warehousing; Transport
Which aid to trade removes the hindrance of information? | Advertising and communication | Banking; Insurance; Warehousing
What is barter? | The direct exchange of goods for goods without money | Buying on credit; Selling at a discount; Online shopping
# Business Communication @i
What are the elements of communication? | Sender, message, channel, receiver and feedback | Only the sender; Only the receiver; Paper and pen
What is feedback in communication? | The receiver's response to the message | The message itself; The channel used; Noise
Give an example of a barrier to communication. | Language differences, noise or poor listening | A clear message; Feedback; A good channel
What is formal communication? | Communication through the official chain of command | Gossip; Talk among friends; The grapevine
What is the grapevine? | Informal communication that spreads through personal contacts | An official notice; A formal report; A circular
# Book-keeping: Basic Concepts
What is book-keeping? | The recording of business transactions in a systematic manner | Analysing financial statements; Auditing accounts; Taxation
What is a transaction? | An exchange of money or money's worth between two parties that can be measured in money | Any conversation; An advertisement; A plan
What is capital? | The amount invested by the owner in the business | A loan from a bank; Goods bought for sale; Cash sales
What are assets? | Things of value owned by the business, such as cash, stock, furniture and machinery | Amounts the business owes; The owner's withdrawals; Expenses
What are liabilities? | Amounts the business owes to outsiders, such as creditors and bank loans | Things the business owns; Capital only; Sales
What are drawings? | Cash or goods taken by the owner for personal use | Expenses of the business; Goods bought for resale; Loans taken
Who is a debtor? | A person who owes money to the business | A person to whom the business owes money; The owner; A supplier paid in cash
Who is a creditor? | A person to whom the business owes money | A person who owes money to the business; A customer who paid in cash; The owner
What is a cash transaction? | A transaction where payment is made at once | A transaction on credit; A transaction with no money; A gift
What are purchases? | Goods bought for resale | Furniture bought for the office; Goods taken by the owner; Expenses paid
What are sales? | Goods sold in the normal course of business | Sale of old furniture; Goods returned; Capital introduced
What is purchases return? | Goods returned to the supplier | Goods returned by a customer; Goods sold; Goods taken by the owner
What is sales return? | Goods returned by a customer | Goods returned to a supplier; Goods destroyed; Goods sold on credit
What is a voucher? | A document that supports a transaction, such as a bill or receipt | A ledger account; A trial balance; A balance sheet
# Accounting Equation
Write the accounting equation. | Assets = Liabilities + Capital | Assets = Liabilities − Capital; Capital = Assets + Liabilities; Liabilities = Assets + Capital
What happens to capital when the business makes a profit? | It increases | It decreases; It stays the same; It becomes zero
What happens to capital when the owner withdraws cash? | It decreases | It increases; It stays the same; It doubles
If assets are ₹80,000 and liabilities are ₹30,000, what is capital? | ₹50,000 | ₹110,000; ₹30,000; ₹80,000 | Capital = Assets − Liabilities.
If capital is ₹60,000 and liabilities are ₹20,000, what are the assets? | ₹80,000 | ₹40,000; ₹60,000; ₹20,000
How does buying furniture for cash affect the accounting equation? | One asset (furniture) rises and another (cash) falls by the same amount; totals do not change. | Assets and capital both rise; Liabilities rise; Capital falls
How does buying goods on credit affect the accounting equation? | Assets (stock) and liabilities (creditors) both rise. | Assets fall; Capital rises; Nothing changes
# Journal and Rules of Debit and Credit
What is a journal? | The book of original entry where transactions are first recorded in date order | A book of accounts by name; A list of balances; The balance sheet
What is the rule for a personal account? | Debit the receiver, credit the giver | Debit what comes in, credit what goes out; Debit expenses, credit incomes; Debit the giver, credit the receiver
What is the rule for a real account? | Debit what comes in, credit what goes out | Debit the receiver, credit the giver; Debit losses, credit gains; Credit what comes in
What is the rule for a nominal account? | Debit all expenses and losses, credit all incomes and gains | Debit the receiver, credit the giver; Debit what comes in; Credit all expenses
Which type of account is the Cash account? | Real account | Personal account; Nominal account; Capital account
Which type of account is the Rent account? | Nominal account | Real account; Personal account; Asset account
Which type of account is Ram's account (a customer)? | Personal account | Real account; Nominal account; Expense account
Which type of account is the Capital account? | Personal account (representative of the owner) | Real account; Nominal account; Asset account
Which account is debited when goods are bought for cash? | Purchases account | Cash account; Sales account; Capital account
Which account is credited when cash is introduced into the business? | Capital account | Cash account; Bank account; Drawings account
Which account is debited when salary is paid? | Salary account | Cash account; Capital account; Bank account
What is a narration? | A short explanation written below a journal entry | The date column; The amount column; The ledger folio
What is double-entry book-keeping? | Every transaction affects two accounts, one debited and one credited with the same amount | Recording a transaction twice in the same account; Only cash transactions are recorded; Writing both in pencil and ink
Who is known as the father of double-entry book-keeping? | Luca Pacioli | Adam Smith; F. W. Taylor; Henri Fayol
# Ledger and Trial Balance
What is a ledger? | The principal book where all accounts are kept, each on its own page | The book of original entry; A list of transactions in date order; A bank statement
What is posting? | Transferring entries from the journal to the ledger | Writing a journal entry; Preparing a trial balance; Balancing a bank account
What does a debit balance in an account mean? | The debit side total is more than the credit side total | Credit exceeds debit; Both sides are equal; The account is closed
What is a trial balance? | A statement of all ledger balances to check the arithmetical accuracy of the books | A final account; The balance sheet; A bank statement
Does an agreed trial balance prove the books are free from all errors? | No: errors of omission, principle and compensating errors do not affect it. | Yes, always; Only if made in ink; Only for cash transactions
What does 'c/d' mean in a ledger? | Carried down | Cash debit; Credit due; Current deposit
`);

const items = [
  imp("Introduction to Commerce and Business", 5, "Distinguish between business, profession and employment.", "They differ in nature of work, qualification, capital, reward and risk.", ["// Nature of work", "Business: production or sale of goods and services · Profession: expert personal service · Employment: work for others", "// Qualification", "Business: none needed by law · Profession: specialised training and membership of a body · Employment: as the employer requires", "// Reward", "Business: profit · Profession: fee · Employment: salary or wage", "// Risk", "Business: high · Profession: low · Employment: almost none", "∴ Example: a shopkeeper, a doctor and a bank clerk"], 5),
  imp("Trade and Aids to Trade", 5, "Explain the aids to trade and the hindrance each removes.", "Transport (place), warehousing (time), banking (finance), insurance (risk), advertising (information).", ["// Aids to trade help buying and selling", "Transport moves goods from producers to consumers: hindrance of place", "Warehousing stores goods until they are needed: hindrance of time", "Banking provides funds and payment services: hindrance of finance", "Insurance covers losses from fire, theft and accidents: hindrance of risk", "∴ Advertising and communication inform buyers: hindrance of information"], 5),
  imp("Journal and Rules of Debit and Credit", 5, "State the golden rules of accounting with one example each.", "Personal: debit the receiver, credit the giver. Real: debit what comes in, credit what goes out. Nominal: debit expenses and losses, credit incomes and gains.", ["// Personal account", "Debit the receiver, credit the giver", "Goods sold to Ram on credit: Ram A/c Dr. To Sales A/c", "// Real account", "Debit what comes in, credit what goes out", "Furniture bought for cash: Furniture A/c Dr. To Cash A/c", "// Nominal account", "Debit all expenses and losses, credit all incomes and gains", "∴ Rent paid: Rent A/c Dr. To Cash A/c"], 4),
  solved("Accounting Equation", "Show the accounting equation for: (i) Started business with cash ₹50,000 (ii) Bought goods on credit ₹10,000 (iii) Bought furniture for cash ₹5,000.", "Assets ₹60,000 = Liabilities ₹10,000 + Capital ₹50,000", ["// (i) Cash 50,000 = Capital 50,000", "Assets 50,000 = Liabilities 0 + Capital 50,000", "// (ii) Stock +10,000, Creditors +10,000", "Assets 60,000 = Liabilities 10,000 + Capital 50,000", "// (iii) Furniture +5,000, Cash −5,000", "∴ Assets 60,000 (Cash 45,000 + Stock 10,000 + Furniture 5,000) = 10,000 + 50,000"], 4),
  solved("Journal and Rules of Debit and Credit", "Journalise: (i) Paid rent ₹2,000 (ii) Sold goods to Mohan on credit ₹6,000 (iii) Withdrew cash for personal use ₹1,000.", "Rent A/c Dr 2,000 To Cash; Mohan A/c Dr 6,000 To Sales; Drawings A/c Dr 1,000 To Cash", ["// (i) Rent is an expense: debit; cash goes out: credit", "Rent A/c Dr. 2,000 To Cash A/c 2,000", "// (ii) Mohan receives goods: debit; sales is income: credit", "Mohan A/c Dr. 6,000 To Sales A/c 6,000", "// (iii) Owner withdraws: Drawings debit; cash goes out: credit", "∴ Drawings A/c Dr. 1,000 To Cash A/c 1,000"], 3),
  unsolved("Ledger and Trial Balance", "Cash account: received ₹20,000 capital, paid ₹5,000 for goods, received ₹3,000 from sales, paid ₹1,500 rent. Find the balance.", "Debit balance ₹16,500", "Debit side: 20,000 + 3,000; credit side: 5,000 + 1,500.", 3),
];
const mcqs = [
  mcq("Accounting Equation", "Which transaction increases both assets and capital?", ["Cash introduced by the owner", "Goods bought on credit", "Cash paid to a creditor", "Furniture bought for cash"], 0, "Cash (asset) and capital both rise."),
  mcq("Journal and Rules of Debit and Credit", "Goods given away as charity are credited to", ["Charity account", "Purchases account", "Cash account", "Sales account"], 1, "Charity A/c is debited and Purchases A/c is credited."),
];
const sheets = [
  { title: "book-keeping.rules", lines: ["// Accounting equation", "Assets = Liabilities + Capital", "Capital = Assets − Liabilities", "Closing capital = Opening capital + Additional capital + Profit − Drawings", "// Golden rules", "Personal: debit the receiver, credit the giver", "Real: debit what comes in, credit what goes out", "Nominal: debit expenses and losses, credit incomes and gains", "// Books", "Journal (original entry) → Ledger (posting) → Trial balance (check)"] },
  { title: "aids.to.trade", lines: ["// Hindrance → aid", "Place → transport", "Time → warehousing", "Finance → banking", "Risk → insurance", "Information → advertising and communication", "// Trade", "Home trade: wholesale and retail", "Foreign trade: import, export and entrepot"] },
];

export const quick = F.quick;
export default pack("ix-commerce", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
