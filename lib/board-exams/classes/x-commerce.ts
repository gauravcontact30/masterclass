import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 10 Commerce (2026-12-07): UP Board Commerce (वाणिज्य), CBSE Elements of Book Keeping and Accountancy with
 * Elements of Business, and ICSE Commercial Studies. ICSE-only topics are tagged i; the bank reconciliation
 * statement is set by UP Board and CBSE (u c).
 */
const F = facts("x-commerce", `
# Cash Book and Subsidiary Books
What is a cash book? | A book in which all cash receipts and payments are recorded; it serves as both journal and ledger | A book of credit sales; A list of debtors; The balance sheet
Can a simple cash book have a credit balance? | No: cash paid can never exceed cash available. | Yes, always; Only at year end; Only for banks
What are the columns of a two-column cash book? | Cash and bank | Cash and discount; Debit and credit only; Sales and purchases
What is a contra entry? | An entry recorded on both sides of the cash book, such as cash deposited into the bank | An entry in the journal only; A wrong entry; A sales entry
What is recorded in the purchases book? | Credit purchases of goods only | Cash purchases; Purchase of furniture; All payments
What is recorded in the sales book? | Credit sales of goods only | Cash sales; Sale of old machinery; All receipts
What is trade discount? | A reduction in list price given to traders, not recorded in the books | A discount for prompt payment; A loss; An income recorded in the books
What is cash discount? | A reduction allowed for prompt payment, recorded in the books | A discount on the list price; A tax; A commission
Goods with list price ₹10,000 are sold at 10% trade discount. What is the invoice value? | ₹9,000 | ₹10,000; ₹9,900; ₹11,000
Which book records goods returned by customers? | Sales returns (returns inward) book | Purchases book; Cash book; Purchases returns book
What is a petty cash book? | A book for small, routine payments kept by the petty cashier | A book of large payments; The main cash book; A sales register
What is the imprest system? | The petty cashier is given a fixed amount, and the amount spent is refunded at the end of the period. | A loan system; A sales system; A bank account
# Trial Balance and Errors
Name an error that does not affect the trial balance. | An error of omission (a transaction not recorded at all) | Wrong totalling of one side; Posting to the wrong side; Omitting one side of an entry
What is an error of principle? | Treating a capital item as revenue or the other way round | Wrong addition; Omitting a transaction; Posting to the wrong person's account
What is a compensating error? | Two errors that cancel each other out | An error of omission; An error of principle; A casting error
What is a suspense account? | A temporary account opened to make the trial balance agree until errors are found | A permanent asset account; A capital account; A bank account
What is a casting error? | A mistake in totalling | A mistake in posting to the wrong account; An omission; An error of principle
# Final Accounts of a Sole Trader
What does the trading account show? | Gross profit or gross loss | Net profit; Financial position; Cash balance
What does the profit and loss account show? | Net profit or net loss | Gross profit only; Assets and liabilities; Cash flows
What does the balance sheet show? | The financial position: assets and liabilities on a date | Profit for the year; Cash received; Sales for the year
Write the formula for gross profit. | Net sales − cost of goods sold | Net sales − all expenses; Net profit + expenses; Sales + purchases
Write the formula for cost of goods sold. | Opening stock + net purchases + direct expenses − closing stock | Sales − profit; Purchases − sales; Opening stock − closing stock only
Where is wages shown in final accounts? | On the debit side of the trading account | Credit side of trading account; In the balance sheet; Credit side of profit and loss account
Where is salary shown in final accounts? | On the debit side of the profit and loss account | Trading account debit side; Balance sheet assets; Credit side of trading account
Where is closing stock shown? | On the credit side of the trading account and as an asset in the balance sheet | Only in the balance sheet; Debit side of trading account; Profit and loss account
Is outstanding salary an asset or a liability? | A liability | An asset; An income; Capital
Is prepaid insurance an asset or a liability? | An asset | A liability; An expense; An income
Opening stock ₹5,000, purchases ₹20,000, closing stock ₹7,000. What is the cost of goods sold? | ₹18,000 | ₹32,000; ₹22,000; ₹15,000
Net sales ₹30,000, cost of goods sold ₹18,000. What is the gross profit? | ₹12,000 | ₹48,000; ₹18,000; ₹30,000
# Depreciation
What is depreciation? | The gradual decrease in the value of a fixed asset due to use, time or obsolescence | A rise in asset value; A cash payment; An income
Give two causes of depreciation. | Wear and tear from use, passage of time, obsolescence and depletion | Inflation and profit; Sales and purchases; Taxes and duties
In the straight line method, the depreciation each year is | The same amount every year | A falling amount every year; A rising amount every year; Zero
In the written down value method, depreciation is charged on | The book value at the start of each year | The original cost every year; The scrap value; The sale price
Write the formula for straight line depreciation. | (Cost − scrap value) ÷ useful life | Cost × useful life; Scrap value ÷ cost; Cost ÷ scrap value
A machine costs ₹50,000, scrap ₹5,000, life 9 years. What is the yearly straight line depreciation? | ₹5,000 | ₹5,556; ₹4,500; ₹6,000 | (50,000 − 5,000) ÷ 9 = 5,000.
Which asset is not depreciated? | Land | Machinery; Building; Furniture
# Bank Reconciliation Statement @uc
What is a bank reconciliation statement? | A statement that explains the difference between the cash book bank balance and the passbook balance | A cash book; A trial balance; A sales register
Why do cheques issued but not presented cause a difference? | The cash book shows the payment, but the bank has not paid it yet. | The bank has charged interest; The cheque was dishonoured; The bank made an error always
How do bank charges affect the passbook and cash book? | They reduce the passbook balance first; the cash book shows them only later. | They increase the passbook balance; They have no effect; They increase the cash book balance
What is an overdraft? | A credit balance in the cash book bank column: the account holder owes the bank | A positive bank balance; A fixed deposit; A cheque
# Capital and Revenue Items @i
What is capital expenditure? | Spending that gives benefit for more than one year, such as buying machinery | Paying salaries; Buying stationery; Paying rent
What is revenue expenditure? | Spending whose benefit is used up within the year, such as wages or rent | Buying land; Buying a building; Installing machinery
Is the cost of installing a new machine capital or revenue expenditure? | Capital expenditure | Revenue expenditure; Deferred revenue; Income
What is a capital receipt? | A receipt that is not from normal business operations, such as a loan or sale of a fixed asset | Sales of goods; Interest received; Commission received
What is deferred revenue expenditure? | Heavy revenue spending whose benefit lasts several years, such as a big advertising campaign | Salary; Purchase of land; Daily wages
# Marketing and Advertising
What are the four Ps of the marketing mix? | Product, price, place and promotion | Product, profit, people and plan; Price, packing, people and profit; Place, plan, product and power
What is advertising? | A paid, non-personal presentation and promotion of goods, services or ideas by an identified sponsor | Free publicity; Personal selling; Packaging
What is personal selling? | Face-to-face presentation of a product to persuade a buyer | Television advertising; Newspaper publicity; Packaging
What is sales promotion? | Short-term incentives such as discounts, free samples and contests to boost sales | Long-term branding; Product design; Personal selling
What is a brand? | A name, sign or symbol that identifies a seller's product | A price tag; A warehouse; A bank account
Give one merit of television advertising. | It reaches a large audience with sound and pictures. | It is the cheapest medium; It is permanent; It is personal
# Banking Services
Which bank account is best for salaried people to save regularly? | Savings account | Current account; Fixed deposit; Overdraft account
Which bank account suits businesses with many daily transactions? | Current account | Savings account; Recurring deposit; Fixed deposit
In which deposit is a fixed amount deposited every month? | Recurring deposit | Fixed deposit; Current account; Savings account
What is a crossed cheque? | A cheque with two parallel lines that can only be paid into a bank account | A cheque paid in cash at the counter; A cancelled cheque; A post-dated cheque
What is a bearer cheque? | A cheque payable to whoever presents it at the bank | A cheque payable only to a named person; A crossed cheque; A gift voucher
What is a demand draft? | An order issued by a bank to pay a sum to a named person at another branch | A loan; A savings account; A cheque book
What is UPI? | Unified Payments Interface, an instant bank-to-bank payment system using a mobile phone | A type of loan; A credit card; A savings scheme
What is an overdraft facility? | Permission to withdraw more than the balance in a current account up to a limit | A fixed deposit; A recurring deposit; A savings scheme
Which is India's central bank? | The Reserve Bank of India | State Bank of India; NABARD; SEBI
# Insurance and Risk
What is insurance? | A contract in which the insurer agrees to compensate the insured for a loss in return for a premium | A bank loan; A savings account; A tax
What is a premium? | The amount paid by the insured to the insurer | The claim amount; The sum assured; Interest on deposits
What does the principle of utmost good faith require? | Both parties must disclose all material facts honestly | The insured must be rich; The claim must be large; The premium must be low
What does the principle of indemnity mean? | The insured is compensated only for the actual loss, not to make a profit | The insured makes a profit; No compensation is paid; The premium is returned
Which insurance does not follow the principle of indemnity? | Life insurance | Fire insurance; Marine insurance; Motor insurance
What does marine insurance cover? | Risks to ships, cargo and freight at sea | Life of the sailor only; Fire at home; Health
What is insurable interest? | A financial interest in the subject matter, so that its loss would cause the insured a loss | Interest on a bank deposit; The premium; The claim
# Consumer Protection
Which Act protects consumers in India now? | The Consumer Protection Act, 2019 | The Consumer Protection Act, 1986 only; The Companies Act, 2013; The Contract Act, 1872
Name two rights of consumers. | The right to safety and the right to be informed (also to choose, be heard, seek redressal, education) | The right to free goods; The right to cheat; The right to no tax
Which commission hears complaints where goods or services paid for are worth up to ₹50 lakh? | The District Commission | The National Commission; The State Commission; The Supreme Court
Which commission hears complaints where goods or services paid for are worth more than ₹2 crore? | The National Commission | The District Commission; The State Commission; A civil court only
What does the ISI mark certify? | Quality of industrial products under BIS standards | Purity of gold only; Agricultural produce; Organic food
What does the Agmark certify? | Quality of agricultural products | Industrial goods; Electrical goods; Gold jewellery
# Entrepreneurship and Small Business
Who is an entrepreneur? | A person who starts a business, takes risks and combines resources to earn profit | A salaried employee; A government officer; A customer
Give two qualities of a good entrepreneur. | Initiative, risk-taking, creativity and leadership | Fear of risk and laziness; Dependence on others; No planning
What is a start-up? | A newly formed business with an innovative idea and potential to grow | An old company; A government department; A charity
Which scheme gives collateral-free loans to small businesses in India? | Pradhan Mantri MUDRA Yojana | Jan Dhan Yojana; Ujjwala Yojana; Swachh Bharat
`);

const items = [
  imp("Final Accounts of a Sole Trader", 5, "Distinguish between a trading account and a profit and loss account.", "The trading account finds gross profit from trading; the profit and loss account finds net profit after all other expenses and incomes.", ["// Trading account", "Records opening stock, purchases, direct expenses, sales and closing stock", "Result: gross profit or gross loss", "// Profit and loss account", "Starts with gross profit; records indirect expenses and other incomes", "Result: net profit or net loss", "∴ Net profit is added to capital in the balance sheet"], 4),
  imp("Depreciation", 5, "Distinguish between the straight line method and the written down value method of depreciation.", "SLM charges a fixed amount on original cost; WDV charges a fixed rate on the reducing book value.", ["// Base", "SLM: original cost · WDV: book value at the start of each year", "// Amount", "SLM: same every year · WDV: falls every year", "// Book value", "SLM: can become zero · WDV: never becomes zero", "∴ SLM suits assets like leases; WDV suits machinery and vehicles"], 4),
  imp("Insurance and Risk", 5, "Explain the principles of insurance.", "Utmost good faith, insurable interest, indemnity, contribution, subrogation, causa proxima and mitigation of loss.", ["Utmost good faith: both parties disclose all material facts", "Insurable interest: the insured must stand to lose from the loss", "Indemnity: compensation only for the actual loss (not in life insurance)", "Contribution: insurers share the loss when there are several policies", "Subrogation: after paying, the insurer takes over the insured's rights", "Causa proxima: the nearest cause of loss must be an insured risk", "∴ Mitigation: the insured must try to reduce the loss"], 5),
  imp("Consumer Protection", 5, "State the rights of consumers under the Consumer Protection Act, 2019.", "Safety, information, choice, being heard, seeking redressal and consumer education.", ["Right to safety from hazardous goods and services", "Right to be informed about quality, quantity, purity and price", "Right to choose from a variety at fair prices", "Right to be heard in appropriate forums", "Right to seek redressal against unfair trade practices", "∴ Right to consumer education"], 4),
  solved("Final Accounts of a Sole Trader", "From: opening stock ₹10,000, purchases ₹40,000, wages ₹5,000, sales ₹70,000, closing stock ₹12,000, find the gross profit.", "₹27,000", ["// Cost of goods sold", "COGS = 10,000 + 40,000 + 5,000 − 12,000 = 43,000", "// Gross profit", "GP = Sales − COGS", "GP = 70,000 − 43,000", "∴ GP = ₹27,000"], 3),
  solved("Depreciation", "A machine is bought for ₹1,00,000. Find its book value after two years at 10% p.a. by the written down value method.", "₹81,000", ["// Year 1", "Depreciation = 10% of 1,00,000 = 10,000", "Book value = 90,000", "// Year 2", "Depreciation = 10% of 90,000 = 9,000", "∴ Book value = ₹81,000"], 3),
  solved("Bank Reconciliation Statement", "Cash book balance ₹15,000. Cheques issued but not presented ₹3,000; cheques deposited but not credited ₹2,000. Find the passbook balance.", "₹16,000", ["// Start with the cash book balance", "15,000", "// Add cheques issued but not presented (the bank still has the money)", "15,000 + 3,000 = 18,000", "// Less cheques deposited but not yet credited", "∴ 18,000 − 2,000 = ₹16,000"], 3, "uc"),
  unsolved("Cash Book and Subsidiary Books", "Goods listed at ₹20,000 are sold at 10% trade discount and 2% cash discount for immediate payment. How much cash is received?", "₹17,640", "Trade discount first: 18,000; then 2% cash discount on 18,000.", 3),
];
const mcqs = [
  mcq("Final Accounts of a Sole Trader", "Carriage inwards is shown in the", ["Trading account", "Profit and loss account", "Balance sheet", "Cash book only"], 0, "It is a direct expense on purchases."),
  mcq("Banking Services", "Interest is not usually paid on a", ["Savings account", "Fixed deposit", "Current account", "Recurring deposit"], 2, "Current accounts are for business transactions and usually earn no interest."),
];
const sheets = [
  { title: "final.accounts", lines: ["// Trading account", "COGS = Opening stock + Purchases + Direct expenses − Closing stock", "Gross profit = Net sales − COGS", "// Profit and loss account", "Net profit = Gross profit + Other incomes − Indirect expenses", "// Balance sheet", "Assets = Liabilities + Capital (+ Net profit − Drawings)", "// Adjustments", "Outstanding expense: add to expense, show as liability", "Prepaid expense: deduct from expense, show as asset"] },
  { title: "depreciation.discount", lines: ["// Depreciation", "SLM = (Cost − Scrap) ÷ Life", "WDV: Dep = Book value × Rate ÷ 100", "// Discounts", "Trade discount on list price: not recorded", "Cash discount on invoice value: recorded", "// Bank reconciliation", "Start from the cash book balance", "Add: cheques issued not presented; Less: cheques deposited not credited, bank charges"] },
];

export const quick = F.quick;
export default pack("x-commerce", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
