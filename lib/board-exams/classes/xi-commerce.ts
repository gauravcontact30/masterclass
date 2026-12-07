import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 11 Commerce (2026-12-07): Accountancy and Business Studies (NCERT for UP Board and CBSE; ISC Accounts and
 * Commerce cover the same ground). Bills of Exchange, dropped by CBSE, is still set by UP Board and ISC (u i).
 */
const F = facts("xi-commerce", `
# Introduction to Accounting
What is accounting? | The process of identifying, measuring, recording and communicating financial information to users | Only recording transactions; Only auditing; Only taxation
Who are the internal users of accounting information? | Owners, management and employees | Creditors and banks; Tax authorities; Investors only
Who are the external users of accounting information? | Investors, creditors, banks, government and the public | Managers only; Owners only; Employees only
What is the end product of the accounting process? | Financial statements | The journal; The ledger; Vouchers
Name two qualitative characteristics of accounting information. | Reliability, relevance, understandability and comparability | Speed and size; Colour and format; Length and cost
What is revenue? | Income from the normal operations of a business, such as sales | Capital introduced; A loan; Drawings
What are fixed assets? | Assets held for long-term use, not for sale, such as machinery and buildings | Stock in trade; Debtors; Cash in hand
What are current assets? | Assets expected to be turned into cash within a year, such as stock and debtors | Land and buildings; Goodwill; Patents
# Theory Base of Accounting
What does the business entity concept say? | The business is separate from its owner | The owner and business are the same; Only cash is recorded; The business will close soon
What does the going concern concept assume? | The business will continue for the foreseeable future | The business will close next year; Assets are shown at sale value; Only profits are recorded
What does the money measurement concept say? | Only transactions measurable in money are recorded | All events are recorded; Only cash is recorded; Quality of staff is recorded
What does the conservatism (prudence) principle say? | Anticipate no profit but provide for all likely losses | Record all expected profits; Ignore losses; Value assets at the highest price
What does the matching concept require? | Expenses of a period are matched with the revenues of the same period | Assets match liabilities; Debits equal credits; Cash matches sales
What does the dual aspect concept lead to? | The accounting equation: Assets = Liabilities + Capital | Single-entry book-keeping; The money measurement concept; Going concern
What is the accrual basis of accounting? | Revenue and expenses are recorded when earned or incurred, not when cash moves | Only cash transactions are recorded; Profit is never recorded; Expenses are ignored
Who issues accounting standards in India? | The ICAI (Accounting Standards Board), notified by the government | The RBI; SEBI; The stock exchanges
What does GST stand for? | Goods and Services Tax | General Sales Tax; Government Service Tax; Goods Supply Tax
What are CGST and SGST? | Central and State GST, levied on supplies within a state | Customs taxes; Income taxes; Taxes on exports only
What is IGST? | Integrated GST, levied on supplies between states | A state tax; A local tax; A customs duty only
# Recording of Transactions: Journal
What is a source document? | A document that gives evidence of a transaction, such as an invoice, receipt or cash memo | The ledger; The trial balance; The balance sheet
What is a compound journal entry? | An entry with more than one debit or credit | An entry with one debit and one credit; A wrong entry; A closing entry
What is the modern rule for assets? | Increase: debit; decrease: credit | Increase: credit; decrease: debit; Always debit; Always credit
What is the modern rule for liabilities and capital? | Increase: credit; decrease: debit | Increase: debit; decrease: credit; Always credit; Always debit
What is the modern rule for expenses? | Increase: debit | Increase: credit; Decrease: debit; Always credit
What is the modern rule for revenues? | Increase: credit | Increase: debit; Decrease: credit; Always debit
Which entry records goods taken by the owner for personal use? | Drawings A/c Dr. To Purchases A/c | Purchases A/c Dr. To Drawings A/c; Capital A/c Dr. To Sales A/c; Drawings A/c Dr. To Sales A/c
Which entry records depreciation on machinery? | Depreciation A/c Dr. To Machinery A/c | Machinery A/c Dr. To Depreciation A/c; Cash A/c Dr. To Machinery A/c; Depreciation A/c Dr. To Cash A/c
Which entry records bad debts? | Bad Debts A/c Dr. To Debtor's A/c | Debtor's A/c Dr. To Bad Debts A/c; Cash A/c Dr. To Bad Debts A/c; Bad Debts A/c Dr. To Cash A/c
# Ledger and Trial Balance
What is the ledger called? | The principal book of accounts | The book of original entry; A subsidiary book; A memorandum book
Which accounts are not balanced but closed by transfer to the trading or profit and loss account? | Nominal accounts | Real accounts; Personal accounts; Capital accounts
Name the methods of preparing a trial balance. | The balance method and the total method (also total-cum-balance) | The cash method and the credit method; The single and double method; The average method
What is an error of commission? | A wrong amount or wrong account (of the right type) recorded, such as posting to Ram instead of Shyam | An error of principle; Omitting a transaction; A compensating error
Name an error disclosed by the trial balance. | Wrong totalling of a subsidiary book or posting to the wrong side | Complete omission; Error of principle; Compensating errors
How is a one-sided error rectified before the trial balance is prepared? | By an explanatory note or a direct entry in the account, without a journal entry | By a journal entry with suspense; By preparing a new ledger; It cannot be rectified
# Bank Reconciliation Statement
What does a favourable cash book balance mean? | A debit balance: money in the bank | An overdraft; A credit balance; A loan
How are cheques deposited but not yet collected treated when starting from the cash book balance? | Deducted | Added; Ignored; Doubled
How is interest credited by the bank treated when starting from the cash book balance? | Added | Deducted; Ignored; Shown separately only
How are bank charges treated when starting from the cash book balance? | Deducted | Added; Ignored; Doubled
How is a direct deposit by a customer into the bank treated when starting from the cash book balance? | Added | Deducted; Ignored; Halved
# Depreciation, Provisions and Reserves
What is a provision? | An amount charged against profit for a known liability or loss whose amount is uncertain | An appropriation of profit; A fixed asset; A liability that is certain
What is a reserve? | An appropriation of profit kept for future needs or to strengthen the business | A charge against profit; A provision for bad debts; An expense
What is a secret reserve? | A reserve that does not appear in the balance sheet | A general reserve; A capital reserve; A provision
Give an example of a provision. | Provision for doubtful debts (also for depreciation or taxation) | General reserve; Capital reserve; Dividend equalisation reserve
Which method of depreciation is accepted for income tax? | The written down value method | The straight line method; The annuity method; The sinking fund method
Which account is opened when an asset is sold under the provision for depreciation method? | Asset Disposal account | Suspense account; Capital account; Goodwill account
# Bills of Exchange @ui
Who is the drawer of a bill of exchange? | The person who writes the bill and is owed the money | The person who must pay; The bank; The payee only
Who is the drawee of a bill? | The person on whom the bill is drawn and who must pay | The person who writes the bill; A witness; The bank
How many days of grace are allowed on a bill of exchange? | Three | Seven; One; None
A bill dated 1 March is drawn for 2 months. What is its due date? | 4 May | 1 May; 3 May; 31 May
What is a promissory note? | A written, unconditional promise by the maker to pay a sum to a person | An order to pay drawn by the creditor; A cheque; A receipt
What is noting of a dishonoured bill? | Recording the fact of dishonour by a notary public | Paying the bill early; Renewing the bill; Endorsing the bill
What is retiring a bill? | Paying the bill before its due date, often for a rebate | Dishonour; Renewal; Discounting
# Financial Statements
What are financial statements? | The trading and profit and loss account (statement of profit and loss) and the balance sheet | The journal and ledger; Vouchers and receipts; The cash book only
What is gross profit? | Net sales minus the cost of goods sold | Net sales minus all expenses; Capital plus profit; Total assets minus liabilities
Is carriage outwards a direct or an indirect expense? | Indirect, shown in the profit and loss account | Direct, in the trading account; A capital item; An asset
How is closing stock valued? | At cost or net realisable value, whichever is lower | Always at cost; At market price; At the highest price
How is accrued income shown in the balance sheet? | As a current asset | As a liability; As capital; It is not shown
How is income received in advance shown in the balance sheet? | As a current liability | As an asset; As capital; It is not shown
What is the effect of providing interest on capital? | It reduces net profit and increases the owner's capital | It increases profit; It has no effect; It reduces capital
What is the order of listing assets called when the least liquid comes first? | Order of permanence | Order of liquidity; Alphabetical order; Random order
# Nature and Purpose of Business
Name the two classes of industry by the stage of production. | Primary, secondary and tertiary industries | Big and small; Public and private; Home and foreign
What are the causes of business risk? | Natural causes, human causes, economic causes and others such as political change | Only profit; Only taxes; Only competition
What is the reward for bearing business risk? | Profit | Wages; Rent; Interest
# Forms of Business Organisation
What is the liability of a sole proprietor? | Unlimited | Limited to capital; Limited by guarantee; Zero
What is the maximum number of partners in a partnership firm? | 50 (under the Companies Act, 2013 and its rules) | 2; 7; 200
What is the minimum number of members in a public company? | Seven | Two; One; Fifty
What is the minimum number of members in a private company? | Two | Seven; One; Ten
What is a one person company (OPC)? | A company with only one member | A sole proprietorship; A partnership of two; A public company
Who manages a Hindu Undivided Family business? | The karta (eldest member) | The youngest member; All coparceners equally; A manager appointed by court
What is the guiding principle of a cooperative society? | Service to members, one member one vote | Maximum profit; Control by one person; Unlimited liability always
What is meant by 'perpetual succession' of a company? | Its existence is not affected by the death or exit of members | It never makes losses; It cannot be closed; It has one owner
What is the common seal of a company? | Its official signature (now optional) | A trademark; A bank stamp; A tax receipt
# Public, Private and Global Enterprises
What is a departmental undertaking? | A public enterprise run as a department of a ministry, such as Indian Railways and India Post | A private company; A cooperative; A partnership
What is a statutory corporation? | A public enterprise set up by a special Act of Parliament or a state legislature, such as LIC | A private company; A partnership; A department
What is a government company? | A company in which the government holds at least 51% of the paid-up capital | One with 25% government holding; A department; A cooperative
What is a multinational corporation? | A company with operations in many countries, controlled from its home country | A local shop; A cooperative; A partnership
What is a joint venture? | Two or more firms combining resources for a common business purpose | A merger of two departments; A sole trader's business; A government grant
# Business Services
What is e-banking? | Banking through the internet and electronic means | Banking only at branches; Cash payments only; Loans only
What is NEFT? | National Electronic Funds Transfer, a system to move money between bank accounts | A credit card; A loan scheme; An insurance policy
What is RTGS used for? | Real-time transfer of large amounts (₹2 lakh and above) between banks | Small cash payments; ATM withdrawals only; Insurance claims
What is a warehouse? | A place for storing goods until they are needed | A shop; A factory; A bank
What is a bonded warehouse? | A warehouse for imported goods on which customs duty is not yet paid | A government office; A cold store only; A retail store
# Emerging Modes of Business
What is e-business? | Conducting business using computer networks and the internet | Business by post only; Barter trade; Door-to-door selling
What is B2C e-commerce? | Business-to-consumer, such as online shopping | Business to business; Consumer to consumer; Government to citizen
What is outsourcing? | Contracting out non-core activities to outside agencies | Doing all work in-house; Buying shares; Hiring permanent staff only
# Social Responsibility and Business Ethics
What is social responsibility of business? | Its obligation to act in ways that benefit society, beyond earning profit | Paying only taxes; Earning maximum profit; Obeying the owner
Which companies must spend on CSR under the Companies Act, 2013? | Those with net worth ₹500 crore or turnover ₹1,000 crore or net profit ₹5 crore and more | All companies; Only government companies; Only partnerships
What share of average net profit must such companies spend on CSR? | At least 2% | 10%; 0.5%; 25%
# Sources of Business Finance
What are owners' funds? | Funds provided by the owners, such as equity shares and retained earnings | Bank loans; Debentures; Trade credit
What are borrowed funds? | Funds raised as loans, such as debentures, bank loans and public deposits | Equity shares; Retained earnings; Reserves
What is retained earnings? | Profit kept in the business instead of being paid as dividend | A bank loan; A debenture; A type of tax
What is a debenture? | A certificate of a loan taken by a company, carrying fixed interest | A share in ownership; A grant; A type of reserve
What is commercial paper? | An unsecured short-term promissory note issued by large companies | A long-term bond; An equity share; A bank loan
What is trade credit? | Credit given by one trader to another for buying goods | A bank loan; A government grant; A share issue
# Internal and International Trade
What is a departmental store? | A large store with separate departments selling many kinds of goods under one roof | A small shop; A street vendor; A mail-order house
What is a chain store (multiple shop)? | A network of shops owned by one organisation selling similar goods | A single large store; A hawker; A cooperative
What is an itinerant trader? | A small trader with no fixed place of business, such as a hawker | A wholesaler; A departmental store; A chain store
What is an export? | Sale of goods or services to another country | Purchase from another country; Sale within the country; Re-export only
What is a bill of lading? | A document issued by a shipping company acknowledging receipt of goods for shipment | An invoice; A letter of credit; A shipping bill only
What is a letter of credit? | A bank's guarantee that the importer's payment will be made | A shipping document; A bill of entry; A certificate of origin
`);

const items = [
  imp("Theory Base of Accounting", 5, "Explain any five fundamental accounting concepts.", "Business entity, money measurement, going concern, matching, dual aspect, accrual and conservatism.", ["Business entity: the business is separate from the owner; capital is a liability to the business", "Money measurement: only transactions measurable in money are recorded", "Going concern: the business is assumed to continue, so assets are shown at cost less depreciation", "Matching: expenses are matched with the revenues they help earn in the same period", "Dual aspect: every transaction has two effects, giving Assets = Liabilities + Capital", "∴ Conservatism: provide for all likely losses, anticipate no profit"], 5),
  imp("Bank Reconciliation Statement", 5, "Why do the cash book and passbook balances differ? Give four causes.", "Timing differences and errors on either side.", ["Cheques issued but not yet presented for payment", "Cheques deposited but not yet collected (credited) by the bank", "Bank charges and interest debited by the bank, not yet entered in the cash book", "Interest or dividends credited by the bank, not yet entered in the cash book", "Direct deposits by customers and direct payments by the bank on standing instructions", "∴ Errors in the cash book or by the bank"], 4),
  imp("Depreciation, Provisions and Reserves", 5, "Distinguish between a provision and a reserve.", "A provision is a charge against profit for a known liability; a reserve is an appropriation of profit.", ["// Nature", "Provision: charge against profit · Reserve: appropriation of profit", "// Purpose", "Provision: for a known liability or loss of uncertain amount · Reserve: to strengthen the business", "// Effect on profit", "Provision: must be made even if there is a loss · Reserve: made only when there is profit", "∴ Provision is shown as a deduction or liability; reserve under reserves and surplus"], 4),
  imp("Forms of Business Organisation", 5, "Compare a sole proprietorship, a partnership and a joint stock company.", "They differ in formation, members, liability, continuity and management.", ["// Formation", "Sole proprietorship: easy · Partnership: by agreement · Company: registration under the Companies Act, 2013", "// Members", "One · 2 to 50 · Private 2 to 200, public at least 7", "// Liability", "Unlimited · Unlimited, joint and several · Limited", "// Continuity", "Ends with the owner · Can end with a partner's death · Perpetual succession", "∴ Management: owner · partners · board of directors"], 5),
  imp("Sources of Business Finance", 5, "Distinguish between equity shares and debentures.", "Equity shares are ownership capital earning dividend; debentures are borrowed capital earning fixed interest.", ["// Status", "Equity: owners · Debentures: creditors", "// Return", "Equity: dividend, varies with profit · Debentures: fixed interest, paid even in loss", "// Voting rights", "Equity: yes · Debentures: no", "// Repayment", "Equity: only on winding up · Debentures: on maturity", "∴ Security: equity unsecured; debentures usually secured"], 4),
  solved("Depreciation, Provisions and Reserves", "A machine costs ₹1,20,000, has a scrap value of ₹20,000 and a life of 5 years. Find the annual depreciation and the rate by the straight line method.", "₹20,000 a year; 16.67%", ["// Annual depreciation", "(Cost − Scrap) ÷ Life = (1,20,000 − 20,000) ÷ 5", "= ₹20,000", "// Rate on cost", "20,000 ÷ 1,20,000 × 100", "∴ Rate ≈ 16.67%"], 3),
  solved("Bills of Exchange", "A bill for ₹10,000 dated 10 January 2026 is drawn for 3 months. Find its due date.", "13 April 2026", ["// Add the term of the bill", "10 January + 3 months = 10 April", "// Add three days of grace", "∴ Due date = 13 April 2026"], 2, "ui"),
  solved("Financial Statements", "Net sales ₹2,00,000, cost of goods sold ₹1,40,000, indirect expenses ₹25,000, other income ₹5,000. Find the gross and net profit.", "GP ₹60,000; NP ₹40,000", ["// Gross profit", "GP = 2,00,000 − 1,40,000 = 60,000", "// Net profit", "NP = GP − indirect expenses + other income", "NP = 60,000 − 25,000 + 5,000", "∴ NP = ₹40,000"], 3),
  unsolved("Recording of Transactions: Journal", "Journalise: (i) Bought goods ₹30,000 plus 12% IGST from a supplier in another state, on credit. (ii) Paid ₹5,000 wages.", "(i) Purchases A/c Dr 30,000, Input IGST A/c Dr 3,600 To Supplier 33,600. (ii) Wages A/c Dr 5,000 To Cash 5,000.", "IGST is 12% of 30,000; it is an input tax credit, debited.", 3),
];
const mcqs = [
  mcq("Theory Base of Accounting", "Closing stock is valued at cost or market price, whichever is lower, because of the", ["Matching concept", "Conservatism principle", "Going concern concept", "Dual aspect concept"], 1, "Prudence: anticipate no profit, provide for losses."),
  mcq("Forms of Business Organisation", "Which form of business has a separate legal entity?", ["Sole proprietorship", "Partnership", "Company", "Hindu Undivided Family"], 2, "A company is an artificial person in law."),
];
const sheets = [
  { title: "accountancy.rules", lines: ["// Accounting equation", "A = L + C", "// Modern rules", "Assets, expenses: increase Dr, decrease Cr", "Liabilities, capital, revenues: increase Cr, decrease Dr", "// Depreciation", "SLM = (Cost − Scrap) ÷ Life; WDV = Book value × Rate", "// Final accounts", "GP = Net sales − COGS; NP = GP − indirect expenses + other income", "// Bills", "Due date = date + term + 3 days of grace", "// GST", "Within a state: CGST + SGST; between states: IGST"] },
  { title: "business.studies", lines: ["// Forms of business", "Sole proprietorship: unlimited liability, 1 owner", "Partnership: 2 to 50 partners, unlimited liability", "Company: private 2 to 200, public at least 7, limited liability, perpetual succession", "// Public enterprises", "Departmental undertaking · statutory corporation · government company (≥ 51%)", "// Finance", "Owners' funds: equity shares, retained earnings", "Borrowed funds: debentures, loans, public deposits, commercial paper, trade credit", "// CSR", "Net worth ₹500 cr / turnover ₹1,000 cr / net profit ₹5 cr → spend ≥ 2% of average net profit"] },
];

export const quick = F.quick;
export default pack("xi-commerce", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
