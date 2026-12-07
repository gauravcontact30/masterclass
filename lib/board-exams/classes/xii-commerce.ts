import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 12 Commerce (2026-12-07): Accountancy (partnership and company accounts, analysis) and Business Studies
 * (management and its functions, finance and marketing): NCERT for UP Board and CBSE, and ISC Accounts and Commerce.
 */
const F = facts("xii-commerce", `
# Partnership: Fundamentals
Which Act governs partnership firms in India? | The Indian Partnership Act, 1932 | The Companies Act, 2013; The Contract Act, 1872; The LLP Act, 2008
What is a partnership deed? | A written agreement setting out the terms of the partnership | A loan document; A share certificate; A bank statement
If there is no deed, how are profits shared? | Equally | In the ratio of capitals; In the ratio of time given; Not at all
If there is no deed, is interest allowed on capital? | No | Yes, at 6%; Yes, at 12%; Yes, at the bank rate
If there is no deed, what interest is allowed on a partner's loan? | 6% per annum | 12% per annum; 9% per annum; No interest
If there is no deed, is salary allowed to a partner? | No | Yes, at market rate; Yes, half the profit; Yes, as agreed orally only
Under the fixed capital method, how many accounts does each partner have? | Two: a capital account and a current account | One; Three; None
Where are interest on capital and partners' salaries recorded? | In the profit and loss appropriation account | In the trading account; In the profit and loss account; In the balance sheet only
What is the average period for interest on drawings when equal sums are drawn at the beginning of each month for a year? | 6.5 months | 6 months; 5.5 months; 12 months
What is the average period for interest on drawings when equal sums are drawn at the end of each month for a year? | 5.5 months | 6 months; 6.5 months; 12 months
What is the average period when equal sums are drawn in the middle of each month for a year? | 6 months | 6.5 months; 5.5 months; 12 months
What is a guarantee of profit to a partner? | An assurance that a partner's share of profit will not be less than a minimum amount | A fixed salary; A loan to the firm; A share of goodwill
# Goodwill: Nature and Valuation
What is goodwill? | The value of a firm's reputation that lets it earn more than normal profits | A tangible asset; A liability; Cash in hand
Is goodwill a tangible or an intangible asset? | An intangible asset | A tangible asset; A current asset; A fictitious asset
What is super profit? | Average profit minus normal profit | Average profit plus normal profit; Total profit; Normal profit minus average profit
Under the super profit method, goodwill equals | Super profit × number of years' purchase | Average profit × years' purchase; Normal profit ÷ rate; Capital × rate
Write the formula for normal profit. | Capital employed × normal rate of return ÷ 100 | Average profit × rate; Super profit × rate; Capital ÷ rate
Under the capitalisation of super profit method, goodwill equals | Super profit × 100 ÷ normal rate of return | Super profit × years' purchase; Average profit × rate; Capital employed × rate
Name a factor that increases goodwill. | A good location, efficient management or a strong customer base | Frequent losses; Poor reputation; High competition
Can self-generated goodwill be recorded in the books? | No (as per AS 26) | Yes, always; Only for companies; Only at year end
# Change in Profit-Sharing Ratio
What is the sacrificing ratio? | The ratio in which old partners give up their shares | The ratio in which partners gain; The new profit ratio; The capital ratio
Write the formula for a partner's sacrifice. | Old share − new share | New share − old share; Old share × new share; Old share ÷ new share
What is the gaining ratio? | The ratio in which continuing partners gain shares | The ratio of sacrifice; The old ratio; The capital ratio
How are accumulated reserves distributed on a change in ratio? | Among the old partners in their old ratio | In the new ratio; Equally; Not distributed
# Admission of a Partner
Why is a revaluation account prepared on admission? | To record changes in the values of assets and liabilities | To record goodwill only; To find the new ratio; To record cash brought in
Is a profit on revaluation shared by the old or new partners? | By the old partners in their old ratio | By all partners in the new ratio; By the new partner only; Equally
How is premium for goodwill brought in by a new partner shared? | Among the sacrificing partners in their sacrificing ratio | In the old ratio always; Equally; In the new ratio
A and B share 3 : 2. C is admitted for 1/5. If A and B keep their old ratio between them, what is the new ratio? | 12 : 8 : 5 | 3 : 2 : 1; 6 : 4 : 5; 12 : 8 : 1
# Retirement and Death of a Partner
Write the formula for a continuing partner's gain. | New share − old share | Old share − new share; Old share + new share; New share ÷ old share
How is a retiring partner's share of goodwill paid by the others? | In the gaining ratio | In the old ratio; Equally; In the capital ratio
To whom is a deceased partner's amount paid? | To his executors (legal representatives) | To the bank; To the other partners; To the government
How is the deceased partner's share of profit till death usually found? | On the basis of time (or sales) from the last balance sheet date | It is not paid; On the whole year's profit; On the capital ratio only
# Dissolution of a Partnership Firm
What is dissolution of a firm? | Closing down the business and ending the relationship among all partners | Admission of a partner; Retirement of one partner; A change in ratio
Which account is opened to close the books on dissolution? | Realisation account | Revaluation account; Suspense account; Goodwill account
How is a profit or loss on realisation shared? | Among the partners in their profit-sharing ratio | Equally always; In the capital ratio; It is not shared
In what order are liabilities settled on dissolution (Section 48)? | Outside creditors first, then partners' loans, then partners' capitals | Capitals first; Partners' loans first; In any order
# Accounting for Share Capital
What is authorised capital? | The maximum capital a company can raise, as stated in its memorandum | Capital actually issued; Capital called up; Capital received
What is subscribed capital? | The part of issued capital taken up by the public | Authorised capital; Reserve capital; Called-up capital
What is reserve capital? | Uncalled capital that can be called only on winding up | Authorised capital; Issued capital; Capital reserve
For what can securities premium be used under Section 52? | Issuing fully paid bonus shares, writing off preliminary expenses or share issue expenses, buy-back, and premium on redemption | Paying dividends; Paying salaries; Buying stock
What is forfeiture of shares? | Cancelling the shares of a member who fails to pay calls, keeping the amount already paid | Issuing new shares; Buying back shares; Splitting shares
Where is the balance of the Share Forfeiture account shown after reissue? | Transferred to Capital Reserve | To general reserve; To profit and loss account; To securities premium
What is the maximum discount allowed on reissue of forfeited shares? | The amount forfeited on those shares | Any amount; 10%; Nothing
What is over-subscription? | When applications are received for more shares than offered | When fewer applications are received; When shares are forfeited; When shares are reissued
What is pro-rata allotment? | Allotting shares in proportion to the shares applied for | Refusing all applications; Allotting all shares to one person; Allotting by lottery only
Can a company issue shares at a discount today? | No, except sweat equity shares (Section 53) | Yes, freely; Only to the public; Only to directors
# Issue of Debentures
Who is a debenture holder? | A creditor of the company | An owner of the company; A director; A partner
Is interest on debentures a charge against profit or an appropriation? | A charge against profit | An appropriation of profit; A capital receipt; A reserve
What are convertible debentures? | Debentures that can be changed into shares | Debentures that cannot be redeemed; Shares with fixed dividend; Bank loans
What are debentures issued as collateral security? | Debentures issued as additional security for a loan | Debentures sold to the public; Shares; Bonus debentures
How is loss on issue of debentures written off? | First from securities premium, then from the statement of profit and loss | From capital; From general reserve only; Never
# Analysis of Financial Statements
Name the tools of financial analysis. | Comparative statements, common-size statements, ratio analysis and cash flow statements | Journal and ledger; Trial balance and vouchers; Budgets only
What is a common-size income statement? | Each item shown as a percentage of revenue from operations | Each item as a percentage of total assets; Items compared over two years; A cash flow statement
What is horizontal analysis? | Comparing figures of several years (comparative statements) | Analysis of one year only; Ratio analysis; Common-size analysis
Under which head is 'Trade payables' shown in a company balance sheet? | Current liabilities | Non-current liabilities; Shareholders' funds; Non-current assets
Under which head is 'Goodwill' shown? | Non-current assets: intangible assets | Current assets; Current liabilities; Shareholders' funds
Under which head is 'Long-term borrowings' shown? | Non-current liabilities | Current liabilities; Shareholders' funds; Non-current assets
# Accounting Ratios
Write the current ratio. | Current assets ÷ current liabilities | Liquid assets ÷ current liabilities; Debt ÷ equity; Net profit ÷ sales
What is the ideal current ratio? | 2 : 1 | 1 : 1; 3 : 1; 1 : 2
Write the quick (liquid) ratio. | Quick assets ÷ current liabilities (quick assets exclude inventory and prepaid expenses) | Current assets ÷ current liabilities; Inventory ÷ current liabilities; Debt ÷ equity
What is the ideal quick ratio? | 1 : 1 | 2 : 1; 3 : 1; 1 : 2
Write the debt–equity ratio. | Long-term debt ÷ shareholders' funds | Total assets ÷ equity; Current liabilities ÷ equity; Equity ÷ debt
Write the inventory turnover ratio. | Cost of revenue from operations ÷ average inventory | Sales ÷ debtors; Net profit ÷ sales; Inventory ÷ sales
Write the gross profit ratio. | Gross profit ÷ net revenue from operations × 100 | Net profit ÷ sales × 100; Gross profit ÷ capital × 100; Sales ÷ gross profit
Write the return on investment. | Profit before interest and tax ÷ capital employed × 100 | Net profit ÷ sales × 100; Sales ÷ capital; Dividend ÷ share price
Which ratio measures a firm's solvency? | Debt–equity ratio | Current ratio; Gross profit ratio; Inventory turnover
What is the interest coverage ratio? | Profit before interest and tax ÷ interest on long-term debt | Interest ÷ profit; Debt ÷ equity; Sales ÷ interest
# Cash Flow Statement
Which Accounting Standard covers the cash flow statement? | AS 3 (Ind AS 7) | AS 1; AS 6; AS 26
Name the three activities in a cash flow statement. | Operating, investing and financing | Buying, selling and storing; Assets, liabilities and capital; Cash, bank and credit
Under which activity is the purchase of machinery shown? | Investing activities | Operating activities; Financing activities; Not shown
Under which activity is the issue of shares shown? | Financing activities | Investing activities; Operating activities; Not shown
Under which activity is interest received by a non-financial company shown? | Investing activities | Operating activities; Financing activities; Not shown
Under which activity is dividend paid shown? | Financing activities | Operating activities; Investing activities; Not shown
Is depreciation added or deducted to find cash from operations (indirect method)? | Added back, as a non-cash expense | Deducted; Ignored; Doubled
What are cash equivalents? | Short-term, highly liquid investments readily convertible to cash, maturing within three months | Long-term investments; Inventory; Fixed deposits for five years
# Nature and Significance of Management
What is management? | The process of getting things done effectively and efficiently with and through people | Only planning; Only controlling; Only hiring
What is effectiveness in management? | Completing tasks and achieving goals on time | Doing work at the lowest cost; Hiring more staff; Using no resources
What is efficiency in management? | Doing tasks correctly at the least cost | Achieving goals at any cost; Working longer hours; Only completing tasks
Name the three levels of management. | Top, middle and lower (supervisory) | High, low and none; Owner, staff and customer; Board, bank and market
What is coordination? | The force that binds all functions of management together | A separate function only of top management; Planning only; Controlling only
Is management a science, an art or a profession? | It has elements of all three | Only a science; Only an art; Only a profession
# Principles of Management
Who gave the fourteen principles of management? | Henri Fayol | F. W. Taylor; Peter Drucker; Elton Mayo
Who is known as the father of scientific management? | F. W. Taylor | Henri Fayol; Max Weber; Peter Drucker
What does unity of command mean? | An employee should receive orders from only one superior | One head and one plan for a group of activities; Orders from many bosses; Group decision-making
What does unity of direction mean? | One head and one plan for a group of activities with the same objective | One superior for each worker; Work divided among many; Fair wages
What is the scalar chain? | The formal chain of authority from the top to the lowest rank | A chain of factories; A chain of shops; A list of salaries
What is a gang plank? | A direct link between employees at the same level, with superiors' approval | A ladder; A safety rule; A type of wage
What is functional foremanship? | Taylor's technique of having eight specialist foremen supervise workers | One foreman for all work; No supervision; A type of incentive
What is the differential piece wage system? | Higher wage rates for efficient workers who meet the standard, lower for others | Equal wages for all; Time-based wages; No wages for slow workers
# Business Environment
Name the dimensions of the business environment. | Economic, social, technological, political and legal | Only economic; Only political; Only social
In which year were the New Economic Policy reforms (LPG) introduced in India? | 1991 | 1947; 1969; 2016
What does LPG stand for? | Liberalisation, Privatisation and Globalisation | Low Price Goods; Licensing, Planning and Growth; Local Production Growth
When was demonetisation announced in India? | 8 November 2016 | 1 July 2017; 1 April 2016; 15 August 2014
# Planning and Organising
What is planning? | Deciding in advance what to do and how to do it | Checking performance; Hiring staff; Motivating workers
What is a single-use plan? | A plan made for a one-time event, such as a budget or programme | A policy; A rule; A procedure
What is a standing plan? | A plan used again and again, such as a policy, procedure or rule | A budget; A programme; A project plan
What is the first step in the organising process? | Identifying and dividing the work | Delegating authority; Hiring staff; Controlling
What is a functional structure? | Grouping activities by function, such as production, marketing and finance | Grouping by product; One person doing everything; No grouping
What is a divisional structure? | Grouping activities by product lines, each with its own functions | Grouping by function; A single department; A matrix only
Can responsibility be delegated? | No: authority can be delegated, but responsibility stays with the superior | Yes, fully; Only to top managers; Only in writing
What is decentralisation? | Spreading decision-making authority to lower levels of the organisation | Keeping all decisions at the top; Firing staff; Closing branches
# Staffing, Directing and Controlling
What is recruitment? | Searching for prospective employees and encouraging them to apply | Selecting the best candidate; Training staff; Fixing wages
Is recruitment a positive or a negative process? | Positive: it attracts applicants | Negative; Neutral; Both always
Is selection a positive or a negative process? | Negative: it rejects unsuitable candidates | Positive; Neutral; Not a process
What is induction training? | Introducing new employees to the organisation and their job | Training for promotion; Training at a separate centre; Apprenticeship
Name the elements of directing. | Supervision, motivation, leadership and communication | Planning, organising and staffing; Recruitment and selection; Budget and audit
Name the lowest need in Maslow's hierarchy. | Basic physiological needs | Self-actualisation; Esteem; Belonging
Name the highest need in Maslow's hierarchy. | Self-actualisation | Safety; Esteem; Physiological
What is controlling? | Checking that performance matches plans and correcting deviations | Making plans; Hiring staff; Motivating workers
What is management by exception? | Managers attend only to significant deviations from standards | Managers check every small detail; Workers control managers; No control
# Financial Management and Markets
Name the three financial decisions. | Investment, financing and dividend decisions | Buying, selling and storing; Hiring, firing and training; Planning, organising and controlling
What is capital budgeting? | Long-term investment decisions in fixed assets | Daily cash management; Paying dividends; Short-term borrowing
What is working capital? | Current assets minus current liabilities | Fixed assets minus long-term debt; Total assets; Share capital
What is financial leverage (trading on equity)? | Using debt to increase the return to equity shareholders | Issuing only equity; Paying all profits as dividend; Reducing assets
What is the money market? | The market for short-term funds of up to one year | The market for shares; The market for long-term loans; A vegetable market
Name two money market instruments. | Treasury bills and commercial paper (also call money, certificates of deposit) | Equity shares and debentures; Mutual funds and bonds; Gold and silver
What is the primary market? | The market for new securities issued for the first time | The stock exchange for existing securities; The money market; A commodity market
What is SEBI? | The Securities and Exchange Board of India, which regulates the securities market | A bank; A stock exchange; An insurance company
When was SEBI given statutory powers? | 1992 | 1988; 1956; 2000
What is dematerialisation? | Converting physical share certificates into electronic form | Selling shares; Cancelling shares; Issuing bonus shares
# Marketing and Consumer Protection
What is the product concept of marketing? | Focus on quality and features of the product | Focus on aggressive selling; Focus on customer needs; Focus on society
What is the marketing concept? | Identifying and satisfying customer needs better than competitors | Producing at the lowest cost; Selling whatever is made; Ignoring customers
What is branding? | Giving a name, sign or symbol to a product to identify it | Packing a product; Pricing a product; Storing a product
What is a trademark? | A brand or part of a brand given legal protection | A price label; A packaging rule; A sales receipt
What is labelling? | Putting information about the product on its package | Branding only; Advertising; Pricing
What is public relations? | Building and maintaining a good image of the organisation among the public | Personal selling; Price cutting; Packaging
What is the time limit to file a consumer complaint under the 2019 Act? | Two years from the cause of action | One year; Five years; Six months
`);

const items = [
  imp("Partnership: Fundamentals", 5, "State the provisions of the Indian Partnership Act, 1932 that apply when there is no partnership deed.", "Equal profits, no interest on capital, no salary, 6% interest on loans, no interest on drawings.", ["Profits and losses are shared equally", "No interest is allowed on partners' capitals", "No interest is charged on drawings", "Interest at 6% p.a. is allowed on a partner's loan to the firm", "No salary or commission is allowed to any partner", "∴ These rules apply unless partners agree otherwise"], 4),
  imp("Goodwill: Nature and Valuation", 5, "Average profit ₹60,000; capital employed ₹4,00,000; normal rate 10%. Find goodwill at 3 years' purchase of super profit, and by capitalising the super profit.", "₹60,000; ₹2,00,000", ["// Normal profit", "4,00,000 × 10/100 = 40,000", "// Super profit", "60,000 − 40,000 = 20,000", "// Super profit method", "Goodwill = 20,000 × 3 = ₹60,000", "// Capitalisation of super profit", "∴ Goodwill = 20,000 × 100/10 = ₹2,00,000"], 4),
  imp("Admission of a Partner", 5, "A and B share profits 3 : 2. C is admitted for a 1/4 share, which he takes 1/8 from A and 1/8 from B. Find the new ratio and the sacrificing ratio.", "New ratio 19 : 11 : 10; sacrificing ratio 1 : 1", ["// New shares", "A = 3/5 − 1/8 = 24/40 − 5/40 = 19/40", "B = 2/5 − 1/8 = 16/40 − 5/40 = 11/40", "C = 1/8 + 1/8 = 10/40", "// The shares add up to 40/40", "New ratio A : B : C = 19 : 11 : 10", "∴ Sacrificing ratio A : B = 1/8 : 1/8 = 1 : 1"], 5),
  imp("Principles of Management", 5, "Explain any five of Fayol's principles of management.", "Division of work, authority and responsibility, discipline, unity of command, unity of direction and others.", ["Division of work: work is divided into small tasks done by specialists", "Authority and responsibility: authority must match responsibility", "Unity of command: each employee gets orders from one superior only", "Unity of direction: one head and one plan for activities with the same objective", "Scalar chain: a formal line of authority, with a gang plank for quick communication", "∴ Also discipline, order, equity, stability of tenure, initiative and esprit de corps"], 5),
  imp("Staffing, Directing and Controlling", 5, "Explain the steps in the controlling process.", "Set standards, measure performance, compare, analyse deviations and take corrective action.", ["Setting performance standards", "Measuring actual performance", "Comparing actual performance with standards", "Analysing deviations, focusing on key areas and exceptions", "∴ Taking corrective action"], 3),
  imp("Marketing and Consumer Protection", 5, "Explain the four elements of the marketing mix.", "Product, price, place and promotion.", ["Product: the goods or services offered, with branding, labelling and packaging", "Price: the amount customers pay, set by cost, demand, competition and objectives", "Place: channels of distribution and physical distribution to reach customers", "Promotion: advertising, personal selling, sales promotion and public relations", "∴ The four Ps are blended to meet customer needs"], 4),
  solved("Partnership: Fundamentals", "A partner withdrew ₹2,000 at the beginning of every month for a year. Interest on drawings is 10% p.a. Find the interest.", "₹1,300", ["// Total drawings", "2,000 × 12 = 24,000", "// Average period for drawings at the start of each month", "6.5 months", "Interest = 24,000 × 10/100 × 6.5/12", "∴ Interest = ₹1,300"], 3),
  solved("Accounting Ratios", "Current assets ₹3,00,000 (inventory ₹1,00,000), current liabilities ₹1,50,000. Find the current and quick ratios.", "Current ratio 2 : 1; quick ratio 1.33 : 1", ["// Current ratio", "3,00,000 ÷ 1,50,000 = 2 : 1", "// Quick assets", "3,00,000 − 1,00,000 = 2,00,000", "// Quick ratio", "∴ 2,00,000 ÷ 1,50,000 = 1.33 : 1"], 3),
  solved("Accounting for Share Capital", "A company issues 10,000 equity shares of ₹10 each at a premium of ₹2. How much is credited to share capital and to securities premium?", "Share capital ₹1,00,000; securities premium ₹20,000", ["// Face value goes to share capital", "10,000 × 10 = 1,00,000", "// Premium goes to securities premium", "10,000 × 2 = 20,000", "∴ Total received = ₹1,20,000"], 2),
  unsolved("Cash Flow Statement", "Net profit ₹50,000, depreciation ₹10,000, increase in trade receivables ₹8,000, increase in trade payables ₹5,000. Find cash from operating activities.", "₹57,000", "Add back depreciation and the rise in payables; deduct the rise in receivables.", 3),
  unsolved("Retirement and Death of a Partner", "A, B and C share 4 : 3 : 2. B retires; A and C continue in the ratio 5 : 3. Find the gaining ratio.", "A : C = 13 : 11", "Gain = new share − old share: A 5/8 − 4/9, C 3/8 − 2/9.", 3),
];
const mcqs = [
  mcq("Accounting Ratios", "Which transaction improves a current ratio of 2 : 1?", ["Paying a creditor in cash", "Buying goods on credit", "Collecting cash from a debtor", "Paying an expense in cash"], 0, "Equal fall in CA and CL raises a ratio above 1."),
  mcq("Cash Flow Statement", "Purchase of a patent is shown under", ["Operating activities", "Investing activities", "Financing activities", "Cash equivalents"], 1, "It is the acquisition of a long-term asset."),
];
const sheets = [
  { title: "partnership.goodwill", lines: ["// No deed (Partnership Act, 1932)", "Profit equal · no interest on capital · no salary · loan interest 6%", "// Interest on drawings: average period", "Beginning of each month 6.5, middle 6, end 5.5 months", "// Goodwill", "Normal profit = Capital employed × NRR/100", "Super profit = Average profit − Normal profit", "Goodwill = Super profit × Years' purchase", "Capitalisation: Goodwill = Super profit × 100/NRR", "// Ratios on reconstitution", "Sacrifice = Old − New; Gain = New − Old"] },
  { title: "ratios.cashflow", lines: ["// Liquidity", "Current ratio = CA/CL (ideal 2 : 1); Quick ratio = (CA − Inventory − Prepaid)/CL (ideal 1 : 1)", "// Solvency", "Debt–equity = Long-term debt/Shareholders' funds", "Interest coverage = PBIT/Interest", "// Activity", "Inventory turnover = Cost of revenue/Average inventory", "Trade receivables turnover = Credit sales/Average receivables", "// Profitability", "GP ratio = GP/Revenue × 100; NP ratio = NP/Revenue × 100; ROI = PBIT/Capital employed × 100", "// Cash flow (AS 3)", "Operating: NP + non-cash items ± working capital changes", "Investing: fixed assets, investments; Financing: shares, debentures, dividends, interest paid"] },
  { title: "management.notes", lines: ["// Functions", "Planning · organising · staffing · directing · controlling", "// Levels", "Top · middle · supervisory", "// Fayol's 14 principles", "Division of work, authority and responsibility, discipline, unity of command, unity of direction, subordination of individual interest, remuneration, centralisation, scalar chain, order, equity, stability of tenure, initiative, esprit de corps", "// Taylor", "Science not rule of thumb, harmony not discord, cooperation, development of each person", "// Marketing mix", "Product · price · place · promotion"] },
];

export const quick = F.quick;
export default pack("xii-commerce", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
