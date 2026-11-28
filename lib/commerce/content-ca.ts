import { parseCourse } from "./parse";

/*
 * CA (ICAI, current scheme): every paper of Foundation, Intermediate and Final, chapter by chapter, with questions and
 * answers written by us from the ICAI syllabus. Format: ./parse.ts. Read on the server only (lib/server/exam-lab.ts).
 * Laws and rates change every Finance Act: questions on rates name the year they hold for, and the lab asks learners
 * to confirm against ICAI's study material for their attempt.
 */
export default parseCourse(`
@ ca-f1
# Theoretical framework | What accounting is and the rules it follows
- Meaning and scope of accounting: Recording, classifying and summarising transactions; Users of accounting information; Accounting as an information system
- Accounting concepts and conventions: Going concern, accrual and consistency; Prudence and materiality; Business entity and money measurement
- Accounting Standards: Role of ICAI and the Accounting Standards Board; AS applicable to non-corporate entities; Need for uniform standards
? Which concept assumes a business will continue for the foreseeable future? | Consistency | Going concern | Accrual | Prudence | 1 | Going concern lets assets be shown at cost instead of break-up value.
? Recording revenue when earned rather than when cash is received follows the | cash basis | accrual concept | entity concept | realisation of cash | 1 | Accrual matches income and expenses to the period they belong to.
~ Which concept treats the owner and the business as separate? | The business entity concept.
# Accounting process | From transaction to trial balance
- Journal and ledger: Golden rules of debit and credit; Posting to ledger accounts; Balancing accounts
- Subsidiary books: Purchases and sales books; Cash book with bank column; Petty cash book on the imprest system
- Trial balance and rectification: Errors disclosed and not disclosed by a trial balance; Suspense account; Rectification entries
? Which error is not disclosed by a trial balance? | Wrong totalling of a ledger | Error of principle | Posting to the wrong side | Omitting one side of an entry | 1 | An error of principle records the right amount on both sides, so the totals still agree.
? A suspense account is opened when | a trial balance does not agree | a debtor is bad | stock is short | a bank charges interest | 0 | It holds the difference until the errors are found and rectified.
~ What is the imprest system? | A fixed petty cash float topped up for the exact amount spent.
# Bank reconciliation and depreciation | Agreeing the bank and spreading asset cost
- Bank reconciliation statement: Causes of difference between cash book and pass book; Unpresented cheques; Preparing the statement
- Depreciation: Meaning and causes; Straight line and written down value methods; Change in method under AS 10
- Inventories: Valuation at cost or net realisable value; FIFO and weighted average; AS 2 basics
? Under the written down value method, the depreciation charge each year | stays the same | rises | falls | is zero after year one | 2 | A fixed rate on a falling balance gives a smaller charge each year.
? AS 2 requires inventory to be valued at | cost | net realisable value | lower of cost and net realisable value | market price | 2 | The lower of cost and NRV avoids overstating assets.
! Explain why the balance in the cash book and the pass book may differ. | Cheques issued but not yet presented for payment; Cheques deposited but not yet cleared; Bank charges and interest recorded by the bank first; Direct credits and debits not yet in the cash book; Errors in either record
~ What does a bank reconciliation statement prove? | That the cash book and pass book differences are explained.
# Final accounts | Trading, profit and loss and balance sheet
- Capital and revenue: Capital and revenue expenditure; Deferred revenue expenditure; Capital and revenue receipts
- Final accounts of sole proprietors: Trading account and gross profit; Profit and loss account; Balance sheet and adjustments
- Incomplete records and non-profit organisations: Statement of affairs method; Receipts and payments account; Income and expenditure account
? A receipts and payments account is | an income statement | a summary of cash transactions | a balance sheet | a trading account | 1 | It records all cash received and paid, whether capital or revenue.
? Outstanding salary at the year end is shown as a | current asset | current liability | capital item | reserve | 1 | It is an expense incurred but not yet paid.
~ What is gross profit? | Sales minus cost of goods sold.
# Partnership and company accounts | Partners, shares and debentures
- Partnership accounts: Profit sharing and appropriation; Admission and retirement of a partner; Goodwill valuation
- Company accounts: Issue of shares at par, premium and discount; Forfeiture and reissue; Issue and redemption of debentures
- Special transactions: Consignment basics; Bills of exchange; Accounting for joint ventures
? On forfeiture, the share capital account is debited with | the amount received | the amount called up | the face value only | the premium | 1 | Capital is debited with the called-up amount of forfeited shares.
? In the absence of a partnership deed, profits are shared | in the capital ratio | equally | in the ratio of drawings | by turnover | 1 | Section 13 of the Indian Partnership Act provides equal sharing.
! What happens to goodwill when a new partner is admitted? | Goodwill is valued by average profit, super profit or capitalisation; The new partner brings a premium for goodwill in cash or it is adjusted through capital; The premium is shared by old partners in their sacrificing ratio; Any existing goodwill in the books is written off in the old ratio
! Distinguish capital expenditure from revenue expenditure. | Capital expenditure gives benefit over many years and is shown as an asset; Revenue expenditure benefits the current year only and goes to the profit and loss account; Examples: buying machinery versus paying wages; Wrong classification misstates both profit and assets
~ What is the sacrificing ratio? | The share of profit old partners give up to a new partner.
~ What is a debenture? | A written acknowledgement of debt issued by a company.

@ ca-f2
# Indian Contract Act, 1872 | Making a valid contract
- Essentials of a valid contract: Offer and acceptance; Lawful consideration and object; Free consent and capacity
- Void and voidable agreements: Coercion, undue influence, fraud and misrepresentation; Mistake; Agreements expressly declared void
- Performance and breach: Discharge of contracts; Remedies for breach and damages; Quasi contracts
? An agreement enforceable by law is a | promise | contract | proposal | consideration | 1 | Section 2(h) defines a contract as an agreement enforceable by law.
? A contract with a minor is | valid | voidable | void ab initio | illegal | 2 | Mohori Bibee v Dharmodas Ghose held a minor's agreement void from the start.
~ What is consideration? | Something in return for a promise, given at the promisor's desire.
# Special contracts | Indemnity, guarantee, bailment, pledge and agency
- Indemnity and guarantee: Parties to each contract; Rights of a surety; Discharge of a surety
- Bailment and pledge: Duties of bailor and bailee; Pledge by non-owners; Rights of the pawnee
- Agency: Creation of agency; Rights and duties of an agent; Termination of agency
? A contract of guarantee has | two parties | three parties | four parties | one party | 1 | Creditor, principal debtor and surety.
? Pledge is bailment of goods as | a gift | security for a debt | sale | hire | 1 | Section 172 defines pledge as bailment as security.
~ Who is a surety? | The person who gives the guarantee.
# Sale of Goods Act, 1930 | Buying and selling goods
- Contract of sale: Sale and agreement to sell; Existing and future goods; Price
- Conditions and warranties: Implied conditions; Caveat emptor and its exceptions; Breach of condition treated as warranty
- Transfer of property and unpaid seller: Passing of property; Rights of an unpaid seller; Lien and stoppage in transit
? The doctrine of caveat emptor means | let the seller beware | let the buyer beware | the buyer is always right | goods are sold on approval | 1 | The buyer must examine goods, subject to statutory exceptions.
? A stipulation essential to the main purpose of the contract is a | warranty | condition | guarantee | representation | 1 | Breach of a condition allows the contract to be repudiated.
! Explain the rights of an unpaid seller against the goods. | Lien: to retain the goods while in possession; Stoppage in transit: when the buyer becomes insolvent; Right of resale: in specified cases; Right to withhold delivery where property has not passed
~ What is an agreement to sell? | A contract where property passes at a future time or on a condition.
# Partnership and LLP | Firms and limited liability partnerships
- Indian Partnership Act, 1932: Nature of partnership; Rights and duties of partners; Registration and its effect
- Dissolution of a firm: Modes of dissolution; Settlement of accounts; Liability after dissolution
- LLP Act, 2008: Nature of an LLP; Designated partners; Conversion and winding up
? The minimum number of designated partners in an LLP is | one | two | three | seven | 1 | At least two designated partners, one of them resident in India.
? Registration of a partnership firm in India is | compulsory | optional, with consequences | banned | only for banks | 1 | An unregistered firm cannot sue third parties to enforce a contract.
~ What is the liability of partners in an LLP? | Limited to their agreed contribution.
# Companies Act and Negotiable Instruments | Company basics and NI Act
- Companies Act, 2013 basics: Meaning and features of a company; Types of companies; Lifting the corporate veil
- Memorandum and articles: Contents of MoA; Doctrine of ultra vires; Doctrine of indoor management
- Negotiable Instruments Act, 1881: Promissory note, bill and cheque; Holder in due course; Crossing and dishonour
? A one person company can be formed by | a natural person who is an Indian citizen and resident | any company | a firm | a trust | 0 | Only a natural person who is an Indian citizen and resident in India may form an OPC.
? Which is not a negotiable instrument under the NI Act? | Cheque | Bill of exchange | Promissory note | Share certificate | 3 | The Act covers promissory notes, bills and cheques.
! Explain the doctrine of indoor management. | Outsiders dealing with a company may assume internal procedures have been complied with; Based on Royal British Bank v Turquand; Protects bona fide third parties; Does not apply where the outsider knew of the irregularity or there was forgery
~ What is a cheque? | A bill of exchange drawn on a specified banker, payable on demand.

@ ca-f3
# Ratio, proportion, indices and logarithms | The algebra toolkit
- Ratio and proportion: Compound and inverse ratios; Continued proportion; Componendo and dividendo
- Indices: Laws of indices; Fractional and negative powers; Simplifying expressions
- Logarithms: Laws of logarithms; Change of base; Antilog and applications
? If a:b = 2:3 and b:c = 4:5, then a:c is | 8:15 | 2:5 | 6:5 | 8:5 | 0 | Multiply: (2 × 4):(3 × 5) = 8:15.
? log 1 to any base equals | 1 | 0 | 10 | the base | 1 | Any base raised to 0 gives 1.
~ What is a^0 for a non-zero a? | 1.
# Equations, inequalities and finance | Solving and the time value of money
- Equations: Linear and quadratic equations; Nature of roots; Simultaneous equations
- Linear inequalities: Graphing inequalities; Feasible region; Applications
- Time value of money: Simple and compound interest; Effective rate; Annuities and present value
? The effective annual rate for 12% compounded quarterly is about | 12% | 12.36% | 12.55% | 13% | 2 | (1 + 0.03)^4 − 1 = 12.55%.
? The roots of x² − 5x + 6 = 0 are | 2 and 3 | −2 and −3 | 1 and 6 | 5 and 6 | 0 | (x − 2)(x − 3) = 0.
! Explain the present value of an ordinary annuity with a formula. | An annuity is equal payments at regular intervals; Present value = A × [1 − (1 + i)^−n] / i; A is the payment, i the rate per period and n the number of periods; Used for loan EMIs and lease valuation
~ What is the formula for compound amount? | A = P(1 + r)^n.
# Permutations, sequences and sets | Counting and series
- Permutations and combinations: nPr and nCr; Circular permutations; Restricted arrangements
- Sequences and series: Arithmetic progression; Geometric progression; Sum to infinity
- Sets, relations and functions: Operations on sets; Venn diagrams; Types of functions
? The number of ways to arrange 4 people around a round table is | 24 | 6 | 12 | 4 | 1 | (n − 1)! = 3! = 6.
? The sum to infinity of 1 + 1/2 + 1/4 + … is | 1 | 2 | 4 | infinite | 1 | a/(1 − r) = 1/(1 − 1/2) = 2.
~ What is 5C2? | 10.
# Logical reasoning | Patterns, directions and relations
- Number series and coding: Missing numbers; Letter coding; Odd one out
- Direction sense and seating: Distance and direction; Linear seating; Circular seating
- Blood relations and syllogisms: Family trees; Coded relations; Statement and conclusion
? Find the next number: 2, 6, 12, 20, 30, ? | 40 | 42 | 44 | 36 | 1 | Differences rise by 2: 4, 6, 8, 10, 12.
? Facing north, a man turns right, then right again. He now faces | north | east | south | west | 2 | Two right turns from north give south.
~ In a syllogism, what is the middle term? | The term common to both premises.
# Statistics | Describing and predicting data
- Measures of central tendency: Mean, median and mode; Weighted and combined mean; Quartiles
- Dispersion: Range and quartile deviation; Mean deviation; Standard deviation and coefficient of variation
- Correlation, regression, probability and index numbers: Karl Pearson and rank correlation; Regression lines; Theoretical distributions and index numbers
? For a moderately skewed distribution, mode equals about | 3 median − 2 mean | 2 median − 3 mean | mean + median | 3 mean − 2 median | 0 | Karl Pearson's empirical relation.
? The correlation coefficient lies between | 0 and 1 | −1 and +1 | −∞ and +∞ | 0 and 100 | 1 | r is a pure number from −1 to +1.
! Distinguish correlation from regression. | Correlation measures the degree of linear relationship between two variables; Regression estimates one variable from another; The correlation coefficient is symmetric but regression coefficients are not; r is the geometric mean of the two regression coefficients
~ What is the coefficient of variation? | Standard deviation divided by mean, times 100.
~ What is the probability of a sure event? | 1.

@ ca-f4
# Nature and scope of economics | Thinking like an economist
- Introduction: Definitions of economics; Micro and macro economics; Positive and normative economics
- Basic problems of an economy: What, how and for whom to produce; Production possibility curve; Capitalist, socialist and mixed economies
- Business economics: Nature and scope; Role in decision making; Opportunity cost
? Opportunity cost is | the money cost of a good | the next best alternative given up | the total cost of production | a sunk cost | 1 | It is the value of the best alternative forgone.
? The production possibility curve is usually | upward sloping | concave to the origin | a horizontal line | convex to the origin | 1 | Rising opportunity cost makes it concave.
~ Who defined economics as the science of scarcity? | Lionel Robbins.
# Demand and supply | How markets set prices
- Theory of demand: Law of demand and exceptions; Determinants of demand; Shifts and movements
- Elasticity: Price, income and cross elasticity; Measuring elasticity; Uses in business
- Consumer behaviour and supply: Utility analysis; Indifference curves; Law of supply and elasticity of supply
? If price falls by 10% and quantity demanded rises by 20%, price elasticity is | 0.5 | 1 | 2 | 20 | 2 | 20% / 10% = 2, elastic demand.
? Giffen goods are an exception to the law of | supply | demand | returns | diminishing utility | 1 | For a Giffen good, demand rises as price rises.
! Explain the determinants of demand. | Price of the good; Income of the consumer; Prices of substitutes and complements; Tastes and preferences; Expectations, population and credit availability
~ What is income elasticity of demand for an inferior good? | Negative.
# Production and cost | Inputs, returns and cost curves
- Theory of production: Factors of production; Law of variable proportions; Returns to scale
- Cost concepts: Fixed and variable cost; Average and marginal cost; Short and long run cost curves
- Economies of scale: Internal and external economies; Diseconomies of scale; Optimum firm
? When marginal product is zero, total product is | zero | at its maximum | falling | negative | 1 | TP peaks where MP = 0.
? Marginal cost cuts average cost at | its maximum | its minimum | any point | the origin | 1 | MC passes through the lowest point of AC.
~ What is a fixed cost? | A cost that does not change with output in the short run.
# Price determination in markets | Perfect competition to monopoly
- Perfect competition: Features; Equilibrium of firm and industry; Short and long run
- Monopoly and price discrimination: Features of monopoly; Equilibrium; Degrees of price discrimination
- Imperfect competition: Monopolistic competition; Oligopoly and kinked demand; Price leadership
? A firm under perfect competition is a | price maker | price taker | monopolist | cartel | 1 | It sells at the market price.
? The kinked demand curve explains price rigidity in | perfect competition | monopoly | oligopoly | monopolistic competition | 2 | Sweezy's model explains sticky oligopoly prices.
! State the conditions for equilibrium of a firm. | Marginal cost equals marginal revenue; MC cuts MR from below; In perfect competition MR equals price; Normal profit in the long run
~ What is price discrimination? | Charging different prices for the same product to different buyers.
# Macroeconomics and money | National income, cycles and the Indian economy
- National income: GDP, GNP and NNP; Methods of measurement; Problems in India
- Business cycles: Phases of a cycle; Causes; Effects on business
- Money and the public sector: Functions of money; RBI and monetary policy; Fiscal functions of government
? The repo rate is the rate at which | banks lend to the public | RBI lends to banks | banks lend to RBI | government borrows | 1 | Banks borrow from RBI against securities at the repo rate.
? GDP at market prices minus depreciation gives | GNP | NDP at market prices | national income | personal income | 1 | NDP = GDP − depreciation.
~ What are the phases of a business cycle? | Expansion, peak, contraction and trough.

@ ca-i1
# Accounting Standards | Applying AS to company accounts
- Presentation standards: AS 1 disclosure of accounting policies; AS 3 cash flow statements; AS 4 events after the balance sheet date
- Measurement standards: AS 2 inventories; AS 9 revenue recognition; AS 10 property plant and equipment
- Other standards: AS 13 investments; AS 16 borrowing costs; AS 29 provisions and contingent liabilities
? Under AS 29, a contingent liability is | recognised as a provision | disclosed in notes | ignored | shown as an asset | 1 | Contingent liabilities are disclosed, not recognised.
? Borrowing costs on a qualifying asset under AS 16 are | expensed always | capitalised | shown as reserve | deducted from sales | 1 | They are capitalised until the asset is ready for use.
~ What does AS 4 deal with? | Contingencies and events occurring after the balance sheet date.
# Company accounts | Schedule III and special transactions
- Financial statements of companies: Schedule III format; Statement of changes in equity; Notes to accounts
- Buyback and redemption: Buyback of securities; Redemption of preference shares; Capital redemption reserve
- Bonus and rights issue: Bonus shares from reserves; Rights issue accounting; Valuation of rights
? A capital redemption reserve is created when preference shares are redeemed out of | fresh issue | profits | debentures | share premium | 1 | Section 55 requires transfer of the nominal value to CRR.
? Bonus shares can be issued out of | revaluation reserve | free reserves and securities premium | borrowed funds | provisions | 1 | Section 63 bars revaluation reserve.
! Explain the conditions for buyback of shares under the Companies Act, 2013. | Authorised by articles and approved by board or special resolution; Not more than 25% of paid up capital and free reserves; Debt equity ratio not more than 2:1 after buyback; Shares fully paid up and buyback completed within one year
~ What is a capital redemption reserve? | A reserve created when shares are redeemed or bought back out of profits.
# Amalgamation and reconstruction | Combining and restructuring companies
- Amalgamation under AS 14: Amalgamation in the nature of merger and purchase; Pooling of interests and purchase methods; Purchase consideration
- Internal reconstruction: Reduction of share capital; Alteration of capital; Accounting entries
- Liquidation: Statement of affairs; Liquidator's final statement; Order of payments
? Under the pooling of interests method, assets are taken at | fair value | book value | market value | replacement cost | 1 | Merger accounting carries book values.
? Purchase consideration in amalgamation is payable to | creditors | shareholders of the transferor company | debenture holders | the government | 1 | It is what the transferee pays the transferor's shareholders.
~ What is internal reconstruction? | Reorganising a company's capital without forming a new company.
# Branch and departmental accounts | Accounts across locations
- Branch accounts: Dependent branches; Debtors and stock and debtors systems; Independent branches
- Departmental accounts: Allocation of expenses; Inter-departmental transfers; Unrealised profit
- Foreign branches: AS 11 translation; Integral and non-integral operations; Exchange differences
? Under the stock and debtors system, goods are sent to the branch at | cost | invoice price | market value | NRV | 1 | Branch stock is kept at invoice price with a branch adjustment account.
? Unrealised profit on closing stock transferred between departments is | added to profit | eliminated | ignored | taxed separately | 1 | Profit not realised outside the business must be removed.
~ What is a branch adjustment account? | It holds the loading on goods sent to a branch at invoice price.
# Consolidation and special accounts | Groups and specialised entities
- Consolidated statements: AS 21 basics; Minority interest; Cost of control
- Financial statements of banks and NBFCs: Key formats; Income recognition; Provisioning norms basics
- Accounting for investments and leases: AS 13 investments; Lease classification basics; Hire purchase
? Minority interest in consolidation represents | the parent's share | outsiders' share in the subsidiary | goodwill | reserves | 1 | It is the share of non-parent shareholders.
? Goodwill on consolidation arises when cost of investment is | less than share of net assets | more than share of net assets | equal | zero | 1 | The excess is goodwill, the shortfall a capital reserve.
! Explain the steps to prepare a consolidated balance sheet. | Identify the date of acquisition and holding percentage; Split subsidiary reserves into pre and post acquisition; Compute goodwill or capital reserve and minority interest; Eliminate inter-company balances and unrealised profit; Combine the remaining assets and liabilities line by line
~ Which AS covers consolidated statements? | AS 21.

@ ca-i2
# Company formation | Incorporation under the Companies Act, 2013
- Preliminary: Definitions; Types of companies; Corporate identity number
- Incorporation: Promoters; Memorandum and articles; Certificate of incorporation
- Prospectus and allotment: Public offer; Private placement; Misstatement in prospectus
? The minimum number of members for a public company is | 2 | 5 | 7 | 50 | 2 | Seven members are required for a public company.
? A private company can have at most | 50 members | 200 members | 500 members | no limit | 1 | Section 2(68) sets 200, excluding employee members.
~ Which document defines a company's internal rules? | The articles of association.
# Share capital and debentures | Raising and managing capital
- Share capital: Kinds of share capital; Issue at premium and sweat equity; Further issue of capital
- Transfer and transmission: Procedure; Refusal of transfer; Nomination
- Debentures and charges: Issue of debentures; Debenture trustees; Registration of charges
? Securities premium cannot be used to | issue bonus shares | write off preliminary expenses | pay dividends | buy back shares | 2 | Section 52 limits its uses and excludes dividends.
? A charge must be registered with the Registrar within | 7 days | 30 days | 90 days | 1 year | 1 | Section 77 sets 30 days, extendable with fees.
~ What is sweat equity? | Shares issued to employees or directors for know-how or value added.
# Management and meetings | Directors and how decisions are made
- Directors: Appointment and qualifications; Independent and woman directors; Duties of directors
- Meetings: Board meetings; Annual general meeting; Resolutions
- Accounts and audit: Books of account; Appointment of auditors; Dividend rules
? An AGM must be held within | 3 months | 6 months | 9 months | 12 months | 1 | Within six months of the financial year end, gap not over 15 months.
? The quorum for a board meeting is | 2 directors or one third, whichever is higher | 5 directors | all directors | half the directors | 0 | Section 174 sets one third or two, whichever is higher.
! Explain the duties of a director under section 166. | Act according to the articles; Act in good faith for the company, members, employees and community; Exercise due care, skill and diligence; Avoid conflicts of interest and undue gain; Not assign the office
~ How many days' notice is needed for a general meeting? | At least 21 clear days.
# Other laws | LLP, FEMA and general clauses
- Limited Liability Partnership Act, 2008: Incorporation; Partners and designated partners; Conversion
- Foreign Exchange Management Act, 1999: Current and capital account transactions; Residential status; Authorised persons
- General Clauses Act, 1897: Important definitions; Computation of time; Powers and functionaries
? Under FEMA, capital account transactions | are freely allowed | need RBI permission unless permitted | are banned | need court approval | 1 | They are permitted only as specified by RBI.
? An LLP must file its annual return within | 30 days | 60 days of year end | 6 months | 1 year | 1 | Form 11 is due within 60 days of the close of the financial year.
~ What does FEMA replace? | FERA, 1973.
# Interpretation of statutes | Reading the law
- Rules of interpretation: Literal rule; Mischief rule; Golden rule
- Internal aids: Title, preamble and headings; Definitions and illustrations; Provisos and explanations
- External aids: Parliamentary history; Dictionaries; Case law
? The mischief rule is also known as | Heydon's rule | the golden rule | ejusdem generis | noscitur a sociis | 0 | It comes from Heydon's Case of 1584.
? Ejusdem generis means | of the same kind | let the buyer beware | by itself | for this purpose | 0 | General words follow the class of the specific words before them.
! Explain the literal rule of interpretation. | Words are given their plain and ordinary meaning; Courts apply it first; Used unless it leads to absurdity; Then the golden rule may apply
~ What is a proviso? | A clause that carves an exception out of the main provision.

@ ca-i3
# Income tax basics | Residence and scope of total income
- Basic concepts: Assessee, assessment year and previous year; Charge of income tax; Rates and surcharge
- Residential status: Individuals, HUFs and companies; Resident and ordinarily resident; Scope of total income
- Exempt incomes: Agricultural income; Allowances and perquisites exempt; Section 10 exemptions
? An individual is resident if in India for at least | 60 days in the year | 182 days in the year | 365 days | 120 days | 1 | 182 days, or 60 days plus 365 days in the four preceding years (with exceptions).
? Agricultural income in India is | fully taxable | exempt from central income tax | taxed at 10% | taxed only for companies | 1 | Section 10(1) exempts it.
~ What is the previous year? | The financial year whose income is taxed in the following assessment year.
# Heads of income | The five heads
- Salaries and house property: Basic salary, allowances and perquisites; Standard deduction; Annual value and deductions
- Profits and gains of business or profession: Allowable expenses; Depreciation; Presumptive taxation
- Capital gains and other sources: Short and long term assets; Exemptions under section 54 family; Income from other sources
? The standard deduction from house property income is | 25% of NAV | 30% of NAV | 50% of NAV | ₹50,000 | 1 | Section 24(a) allows 30% of net annual value.
? Presumptive taxation for small businesses is under section | 44AB | 44AD | 80C | 10(10D) | 1 | Section 44AD deems profit at 8% (6% for digital receipts).
! List the five heads of income. | Salaries; Income from house property; Profits and gains of business or profession; Capital gains; Income from other sources
~ What is set off of losses? | Adjusting a loss against income of the same or another head.
# Deductions and computation | From gross to taxable income
- Deductions under Chapter VI-A: Section 80C and related; Health insurance under 80D; Donations under 80G
- Clubbing and set off: Clubbing of income; Set off and carry forward; Order of set off
- Computation and returns: Total income and tax liability; TDS, TCS and advance tax; Filing of returns
? Section 80D relates to | life insurance | health insurance premium | home loan principal | donations | 1 | It allows a deduction for medical insurance premium.
? Advance tax is payable when estimated tax is at least | ₹5,000 | ₹10,000 | ₹50,000 | ₹1 lakh | 1 | Section 208 sets ₹10,000 or more.
~ What is TDS? | Tax deducted at source by the payer.
# GST concepts | Supply and levy
- Introduction to GST: Constitutional amendment; CGST, SGST and IGST; GST Council
- Supply: Meaning and scope; Composite and mixed supply; Exempt and zero rated supply
- Charge of GST: Levy and collection; Reverse charge; Composition scheme
? GST was introduced by the Constitution amendment numbered | 99th | 100th | 101st | 103rd | 2 | The 101st Amendment Act, 2016.
? Inter-state supplies attract | CGST and SGST | IGST | UTGST only | no GST | 1 | IGST applies to inter-state supplies.
! Distinguish composite supply from mixed supply. | Composite supply has a principal supply naturally bundled with others, taxed at the principal supply's rate; Mixed supply is two or more independent supplies at a single price; Mixed supply is taxed at the highest rate among them; Example: hotel stay with breakfast versus a festive gift pack
~ Who chairs the GST Council? | The Union Finance Minister.
# GST procedures | Credit, registration, invoices and returns
- Input tax credit: Eligibility and conditions; Blocked credits; Apportionment
- Registration: Threshold limits; Compulsory registration; Cancellation
- Tax invoice, payment and returns: Time of supply; Payment of tax; Main returns
? Input tax credit is blocked on | raw materials | motor vehicles for personal use (with exceptions) | capital goods for business | input services | 1 | Section 17(5) blocks credit on certain motor vehicles.
? The general threshold for GST registration for goods suppliers in most states is aggregate turnover above | ₹10 lakh | ₹20 lakh | ₹40 lakh | ₹1 crore | 2 | ₹40 lakh for goods in most states, ₹20 lakh for services.
~ What is reverse charge? | The recipient pays the GST instead of the supplier.

@ ca-i4
# Cost concepts and material | Elements of cost
- Introduction to cost accounting: Objectives; Cost unit and cost centre; Classification of costs
- Material cost: Purchase and storage; EOQ and stock levels; Pricing of issues
- Employee cost: Time and piece rate; Incentive plans; Labour turnover
? EOQ is where | ordering cost exceeds carrying cost | ordering cost equals carrying cost | carrying cost is zero | stock is zero | 1 | Total cost is lowest when the two costs are equal.
? Halsey and Rowan are | stock valuation methods | incentive plans | budgets | overhead methods | 1 | Both are premium bonus schemes.
~ What is the EOQ formula? | Square root of (2 × annual demand × ordering cost / carrying cost per unit).
# Overheads and costing methods | Absorbing overhead and costing jobs
- Overheads: Allocation and apportionment; Absorption rates; Under and over absorption
- Job, batch and contract costing: Job cost sheet; Batch costing; Contract accounts
- Process and joint products: Normal and abnormal loss; Equivalent units; By-products and joint costs
? Abnormal loss in process costing is | absorbed by good units | charged to costing profit and loss | ignored | treated as normal | 1 | It is valued like good units and written off.
? Primary distribution of overheads is | to production departments only | to all departments | to products | to customers | 1 | Overheads first go to all departments, then service costs are re-apportioned.
! Explain equivalent units in process costing. | Work in progress is converted into fully completed units; Separate equivalents for material, labour and overhead; Used to find cost per unit; Methods: FIFO and weighted average
~ What is a by-product? | A product of small value produced along with the main product.
# Marginal costing | Contribution and decisions
- Marginal costing: Contribution and P/V ratio; Break-even point; Margin of safety
- Decision making: Make or buy; Key factor; Shut down decisions
- Activity based costing: Cost drivers; Activity pools; Comparison with traditional costing
? Break-even point in units is | fixed cost ÷ contribution per unit | sales ÷ P/V ratio | profit ÷ contribution | variable cost ÷ price | 0 | BEP = fixed cost / contribution per unit.
? Margin of safety is | actual sales − break-even sales | profit ÷ fixed cost | fixed cost ÷ sales | contribution − profit | 0 | Sales above break-even.
~ What is the P/V ratio? | Contribution as a percentage of sales.
# Standard costing and budgets | Planning and control
- Standard costing: Setting standards; Material and labour variances; Overhead variances
- Budgetary control: Types of budgets; Flexible budget; Zero based budgeting
- Cost records: Integrated and non-integrated accounts; Reconciliation of cost and financial profit; Cost audit and cost records rules
? A favourable material price variance arises when | actual price is above standard | actual price is below standard | more material is used | less material is used | 1 | MPV = (SP − AP) × AQ.
? A budget that changes with activity level is | fixed budget | flexible budget | master budget | capital budget | 1 | Flexible budgets are revised for actual output.
! Explain zero based budgeting. | Each activity is justified from zero every period; No past figures are assumed; Decision packages are ranked; Resources go to the highest priority packages
~ Name two labour variances. | Labour rate variance and labour efficiency variance.
# Service costing and reconciliation | Costing services and reconciling
- Service costing: Transport costing; Hotel and hospital costing; Composite units
- Unit and batch costing: Output costing; Batch EOQ; Applications
- Reconciliation: Reasons for differences; Memorandum reconciliation account; Preparing the statement
? The cost unit for transport is usually | per kilometre | tonne-kilometre or passenger-kilometre | per trip only | per hour | 1 | Composite units reflect both load and distance.
? Notional rent included only in cost accounts causes | higher cost profit | lower cost profit | no difference | higher financial profit only | 1 | An extra cost in cost books lowers costing profit.
~ What is a composite cost unit? | A unit made of two measures, such as passenger-kilometre.

@ ca-i5
# Nature of audit | Objectives and standards
- Nature, objective and scope: Meaning of audit; Inherent limitations; Auditor's independence
- Standards on Auditing: Role of the AASB; SA 200 overall objectives; Professional scepticism
- Audit strategy and planning: SA 300; Audit programme; Materiality under SA 320
? SA 320 deals with | audit evidence | materiality in planning and performing an audit | audit documentation | going concern | 1 | It covers materiality.
? Professional scepticism means | trusting management | a questioning mind | refusing all evidence | auditing only cash | 1 | SA 200 requires a questioning mind alert to misstatement.
~ What is an audit programme? | A detailed plan of audit procedures to be performed.
# Risk and internal control | Assessing what can go wrong
- Risk assessment: Inherent, control and detection risk; SA 315; Responses to assessed risks
- Internal control: Components of internal control; Testing controls; Communicating deficiencies
- Audit in an IT environment: IT general controls; Application controls; Data analytics
? Audit risk is made up of | inherent, control and detection risk | business and legal risk | sampling and non-sampling risk | market and credit risk | 0 | Audit risk = RMM × detection risk.
? The auditor can directly control | inherent risk | control risk | detection risk | business risk | 2 | Detection risk depends on the auditor's procedures.
! Explain the components of internal control. | Control environment; Entity's risk assessment process; Information system and communication; Control activities; Monitoring of controls
~ What is a walkthrough test? | Tracing a transaction through the system to confirm controls.
# Audit evidence | Gathering and documenting
- Audit evidence: Sufficient and appropriate evidence; Procedures to obtain it; External confirmations
- Audit sampling: Statistical and non-statistical sampling; Sample design; Evaluating results
- Documentation: SA 230; Audit file; Ownership of working papers
? Working papers belong to | the client | the auditor | the government | the shareholders | 1 | SA 230: audit documentation is the auditor's property.
? Evidence from external sources is generally | less reliable | more reliable | irrelevant | inadmissible | 1 | Independent external evidence is more reliable.
~ What is vouching? | Checking entries against supporting documents.
# Company audit and reporting | Auditing companies
- Company audit: Appointment and rotation; Powers and duties; Branch audit
- Audit reports: SA 700 unmodified opinion; Modified opinions under SA 705; Emphasis of matter
- Special audits: Bank audit basics; Audit of government entities; Audit of different entities
? Auditor rotation for listed companies limits an individual auditor to | one term of 5 years | two terms of 5 years | 3 years | no limit | 0 | An individual can serve one term of five consecutive years.
? An adverse opinion is given when misstatements are | material but not pervasive | material and pervasive | immaterial | unknown | 1 | Material and pervasive misstatement leads to an adverse opinion.
! Distinguish a qualified opinion from a disclaimer of opinion. | Qualified: material but not pervasive misstatement or limitation; Disclaimer: unable to get sufficient evidence and possible effects are material and pervasive; Qualified still gives an opinion except for the matter; A disclaimer gives no opinion
~ Which SA deals with forming an opinion? | SA 700.
# Ethics | The Code of Ethics
- Code of Ethics: Fundamental principles; Threats and safeguards; Independence
- Professional misconduct: Chartered Accountants Act schedules; Disciplinary mechanism; Common cases
- Quality control: SQC 1 basics; Engagement quality review; Peer review
? Which is a fundamental principle of the Code of Ethics? | Profit maximisation | Objectivity | Advertising | Competition | 1 | Integrity, objectivity, competence and due care, confidentiality and professional behaviour.
? Self review threat arises when an auditor | audits their own work | is related to the client | is intimidated | advocates for the client | 0 | Reviewing work one prepared undermines objectivity.
~ Name the five fundamental principles. | Integrity, objectivity, professional competence and due care, confidentiality, professional behaviour.

@ ca-i6
# Financing decisions | Sources and cost of capital
- Scope of financial management: Objectives; Role of the finance manager; Wealth maximisation
- Sources of finance: Equity, debt and hybrids; Short and long term sources; New instruments
- Cost of capital: Cost of debt and equity; CAPM and dividend growth; Weighted average cost of capital
? Wealth maximisation is preferred to profit maximisation because it | ignores risk | considers time value and risk | uses accounting profit | is short term | 1 | It values cash flows adjusted for time and risk.
? Cost of debt is lower than cost of equity mainly because | debt is riskier for investors | interest is tax deductible and debt is less risky | debt is permanent | equity has no cost | 1 | The tax shield and lower risk reduce it.
~ What is WACC? | The weighted average of the costs of each source of capital.
# Capital structure and leverage | Mixing debt and equity
- Capital structure theories: Net income and net operating income approaches; MM hypothesis; Traditional view
- Leverage: Operating, financial and combined leverage; EBIT-EPS analysis; Indifference point
- Financial planning: Ratio analysis; Funds flow and cash flow; Forecasting
? Degree of financial leverage is | EBIT ÷ EBT | contribution ÷ EBIT | sales ÷ EBIT | EBT ÷ EBIT | 0 | DFL = EBIT / EBT.
? Under MM without taxes, firm value | rises with debt | is independent of capital structure | falls with debt | depends on dividends | 1 | Modigliani and Miller's proposition I.
~ What is combined leverage? | Operating leverage multiplied by financial leverage.
# Investment decisions | Capital budgeting
- Capital budgeting: Payback and ARR; NPV and profitability index; IRR
- Risk in capital budgeting: Sensitivity analysis; Certainty equivalent; Risk adjusted discount rate
- Dividend decisions: Walter and Gordon models; MM dividend irrelevance; Dividend policy
? A project is accepted under NPV if NPV is | negative | positive | zero only | below cost | 1 | Positive NPV adds value.
? IRR is the rate at which NPV is | maximum | zero | one | equal to cost | 1 | IRR equates PV of inflows with outflows.
! Compare NPV and IRR. | NPV gives an absolute value and assumes reinvestment at the cost of capital; IRR gives a rate and assumes reinvestment at IRR; They may conflict for mutually exclusive projects; NPV is preferred when they conflict
~ What does the profitability index measure? | PV of inflows divided by PV of outflows.
# Working capital | Running the business day to day
- Working capital: Operating cycle; Estimating requirements; Financing working capital
- Receivables and inventory: Credit policy; Factoring; Inventory control
- Cash management: Cash budget; Baumol and Miller-Orr models; Treasury management
? The operating cycle starts with | sale of goods | purchase of raw materials | cash collection | payment to creditors | 1 | It runs from buying materials to collecting cash from customers.
? Factoring means | selling receivables to a factor | buying inventory | issuing shares | borrowing from RBI | 0 | A factor buys and collects receivables.
~ What is net working capital? | Current assets minus current liabilities.
# Strategic management | Strategy for business
- Introduction to strategic management: Strategic intent; Vision and mission; Levels of strategy
- Strategic analysis: External environment; Industry analysis and five forces; Internal analysis and SWOT
- Strategic choices and implementation: Corporate and business level strategies; Functional strategies; Organisation structure and strategic control
? Porter's generic strategies are cost leadership, differentiation and | diversification | focus | integration | divestment | 1 | Focus targets a narrow segment.
? BCG matrix classifies businesses by market growth and | profitability | relative market share | cost | number of products | 1 | Stars, cash cows, question marks and dogs.
! Explain Porter's five forces. | Threat of new entrants; Bargaining power of suppliers; Bargaining power of buyers; Threat of substitutes; Rivalry among existing competitors
~ What is a cash cow in the BCG matrix? | A high-share business in a slow-growth market.

@ ca-x1
# Ind AS framework | Reporting under Ind AS
- Conceptual framework: Objective of reporting; Qualitative characteristics; Elements and measurement
- First-time adoption: Ind AS 101; Exemptions and exceptions; Transition date
- Presentation: Ind AS 1; Ind AS 8 policies and errors; Ind AS 10 events after the reporting period
? Ind AS 101 deals with | revenue | first-time adoption | leases | income taxes | 1 | It covers the first Ind AS financial statements.
? A change in accounting estimate under Ind AS 8 is applied | retrospectively | prospectively | never | only with approval | 1 | Estimates change prospectively, policies retrospectively.
~ What are the fundamental qualitative characteristics? | Relevance and faithful representation.
# Assets and liabilities | Recognising and measuring items
- Property and intangibles: Ind AS 16; Ind AS 38; Impairment under Ind AS 36
- Provisions and taxes: Ind AS 37; Ind AS 12 deferred tax; Ind AS 19 employee benefits
- Leases: Ind AS 116 lessee model; Right-of-use asset; Lessor accounting
? Under Ind AS 116 a lessee recognises | only an expense | a right-of-use asset and a lease liability | nothing | only a liability | 1 | Most leases come on balance sheet.
? An asset is impaired when carrying amount exceeds | fair value | recoverable amount | cost | value in use only | 1 | Recoverable amount is the higher of FVLCD and value in use.
~ What is recoverable amount? | The higher of fair value less costs of disposal and value in use.
# Revenue and financial instruments | Income and financial items
- Revenue: Ind AS 115 five-step model; Performance obligations; Variable consideration
- Financial instruments: Ind AS 32 and 109; Classification and measurement; Expected credit loss
- Fair value and share-based payment: Ind AS 113; Ind AS 102; Equity and cash settled awards
? The first step of the Ind AS 115 model is to | identify the contract | allocate the price | recognise revenue | identify obligations | 0 | Contract, obligations, price, allocation, recognition.
? Ind AS 109 impairment uses | incurred loss | expected credit loss | no impairment | fair value only | 1 | ECL is forward looking.
! State the five steps of Ind AS 115. | Identify the contract with a customer; Identify performance obligations; Determine the transaction price; Allocate the price to obligations; Recognise revenue when each obligation is satisfied
~ What is a performance obligation? | A promise to transfer a distinct good or service.
# Group accounts | Business combinations and consolidation
- Business combinations: Ind AS 103 acquisition method; Goodwill and bargain purchase; Common control
- Consolidation: Ind AS 110 control; Non-controlling interest; Intra-group eliminations
- Associates and joint arrangements: Ind AS 28 equity method; Ind AS 111; Disclosures under Ind AS 112
? Control under Ind AS 110 requires power, exposure to variable returns and | majority shares only | ability to use power to affect returns | board seats | profit | 1 | All three elements must be present.
? Associates are accounted for using the | proportionate method | equity method | cost method | fair value method | 1 | Ind AS 28 applies the equity method.
~ What is a bargain purchase? | Acquiring net assets for less than their fair value.
! Explain the acquisition method under Ind AS 103. | Identify the acquirer and the acquisition date; Recognise identifiable assets acquired and liabilities assumed at fair value; Measure non-controlling interest at fair value or proportionate share; Recognise goodwill or a gain on bargain purchase
# Other reporting | Analysis and emerging areas
- Analysis of financial statements: Ind AS compliance review; Common errors; Carve-outs
- Other standards: Ind AS 33 EPS; Ind AS 108 segments; Ind AS 24 related parties
- Integrated and sustainability reporting: BRSR; Integrated reporting framework; Corporate social responsibility reporting
? Basic EPS is profit attributable to equity holders divided by | total shares issued | weighted average shares outstanding | authorised capital | preference shares | 1 | Ind AS 33 uses the weighted average.
? BRSR is required for | all companies | top listed companies by market capitalisation | banks only | private companies | 1 | SEBI requires it from the top 1,000 listed companies.
~ Which Ind AS covers operating segments? | Ind AS 108.

@ ca-x2
# Financial policy and risk | Strategy and risk management
- Financial policy and corporate strategy: Strategic financial decisions; Sustainable growth; Value creation
- Risk management: Types of risk; Value at risk; Evaluating risk
- Valuation: Methods of valuation; Discounted cash flow; Relative valuation
? Value at risk measures | expected return | maximum loss at a confidence level over a period | average loss | dividend risk | 1 | VaR gives a loss threshold at a confidence level.
? The DCF method values a business by | book value | discounting future free cash flows | market capitalisation only | dividends paid | 1 | Value equals PV of expected free cash flows.
~ What is sustainable growth rate? | ROE × retention ratio.
# Securities and portfolio | Bonds, shares and portfolios
- Security analysis and valuation: Bond valuation and duration; Equity valuation; Fundamental and technical analysis
- Portfolio management: Markowitz theory; CAPM and beta; Arbitrage pricing theory
- Mutual funds and securitisation: NAV; Types of schemes; Securitisation process
? A beta greater than 1 means a stock is | less volatile than the market | more volatile than the market | risk free | uncorrelated | 1 | It moves more than the market.
? Duration of a zero coupon bond equals its | coupon | maturity | yield | price | 1 | All cash comes at maturity.
! Explain the CAPM equation. | Expected return = Rf + β (Rm − Rf); Rf is the risk free rate; β measures systematic risk; (Rm − Rf) is the market risk premium
~ What is NAV of a mutual fund? | Net assets divided by units outstanding.
# Derivatives | Futures, options and swaps
- Derivatives: Forwards and futures; Options and pay-offs; Swaps
- Option pricing: Binomial model; Black-Scholes model; Put-call parity
- Hedging: Hedging with futures; Hedge ratio; Commodity derivatives
? A call option gives the right to | sell | buy | both | neither | 1 | The holder may buy at the strike price.
? Put-call parity links call price, put price, spot and | dividend | PV of strike price | volume | beta | 1 | C + PV(K) = P + S.
~ What is a swap? | An agreement to exchange cash flows.
# Foreign exchange and international finance | Currency risk
- Foreign exchange exposure: Transaction, translation and economic exposure; Forward cover; Money market hedge
- Exchange rate theories: Interest rate parity; Purchasing power parity; International Fisher effect
- International financial management: International capital budgeting; ADRs and GDRs; External commercial borrowings
? Interest rate parity relates forward premium to | inflation difference | interest rate difference | tax difference | GDP | 1 | Forward premium reflects interest differentials.
? A money market hedge uses | options | borrowing and lending in two currencies | futures only | swaps only | 1 | It creates a synthetic forward.
! Explain the types of foreign exchange exposure. | Transaction exposure from contracted foreign currency cash flows; Translation exposure from restating foreign subsidiaries' accounts; Economic exposure from the effect on future cash flows and competitiveness; Each needs different hedging
~ What is an ADR? | A depositary receipt issued in the US for shares of a foreign company.
# Mergers and startups | Corporate restructuring
- Mergers and acquisitions: Types of mergers; Swap ratio; Synergy
- Corporate restructuring: Demergers; Buyouts; Financial restructuring
- Startup finance: Venture capital; Angel investors; Startup valuation basics
? The exchange ratio in a merger is based on | number of employees | relative values of shares | dividend rate | total assets | 1 | Swap ratio = target share value / acquirer share value.
? A leveraged buyout is financed largely by | equity | debt | grants | retained earnings | 1 | LBOs use significant borrowing.
~ What is synergy? | Combined value greater than the sum of separate values.

@ ca-x3
# Quality control and ethics | Firm-level quality and ethics
- Quality control: SQC 1 and SQM 1; Engagement quality review; Monitoring
- Professional ethics: Code of Ethics; Independence requirements; Professional misconduct cases
- Liabilities of auditors: Civil and criminal liability; Liability under the Companies Act; Liability to third parties
? Engagement quality review is mainly required for | all small entities | listed entity audits | tax audits | internal audits | 1 | Audits of listed entities require EQR.
? Under the Chartered Accountants Act, misconduct schedules are | First and Second | Third and Fourth | Fifth and Sixth | none | 0 | First and Second Schedules list misconduct.
~ What is SQC 1? | The standard on quality control for firms.
# Planning and risk | Strategy, materiality and risk
- Audit planning: Strategy and plan; Materiality; Using the work of experts
- Risk assessment and response: SA 315 revised; SA 330 responses; Fraud under SA 240
- Analytical procedures: SA 520; Substantive analytics; Final review
? SA 240 deals with | going concern | auditor's responsibilities relating to fraud | related parties | estimates | 1 | It covers fraud in an audit.
? SA 520 relates to | audit sampling | analytical procedures | external confirmations | written representations | 1 | It covers analytical procedures.
! Explain the auditor's responsibilities regarding fraud under SA 240. | Maintain professional scepticism; Discuss fraud risk within the team; Identify and assess risks of material misstatement due to fraud; Respond to assessed risks and test journal entries; Communicate and report fraud as required
~ What is management override of controls? | Management bypassing controls, a significant fraud risk.
# Special audits | Groups, banks and others
- Group audits: SA 600; Component auditors; Consolidated statements
- Bank and NBFC audits: Income recognition and NPAs; Long form audit report; NBFC directions
- Other audits: Audit of public sector entities; Internal audit; Due diligence and investigation
? SA 600 covers | using another auditor's work in group audits | sampling | analytics | estimates | 0 | It covers group audits and component auditors.
? A loan becomes an NPA if interest or principal is overdue for more than | 30 days | 60 days | 90 days | 180 days | 2 | The 90-day norm applies.
~ What is a component auditor? | The auditor of a part of a group.
# Reporting | Opinions and special reports
- Audit reports: SA 700; SA 701 key audit matters; SA 705 and 706
- CARO 2020: Applicability; Reporting clauses; Exemptions
- Other reports: Reports under the Companies Act; Comfort letters; Certificates
? Key audit matters are communicated in the report of | all entities | listed entities | partnerships | trusts | 1 | SA 701 applies to listed entities.
? CARO 2020 does not apply to | public companies | one person companies | large private companies | listed companies | 1 | OPCs and small companies are exempt.
! Explain key audit matters. | Matters of most significance in the audit of the current period; Selected from matters communicated to those charged with governance; Described in a separate section of the report; Do not modify the opinion
~ Which SA covers emphasis of matter paragraphs? | SA 706.
# Emerging areas | Technology and sustainability
- Audit in an automated environment: IT audit; Data analytics; Cyber risk
- Sustainability and ESG assurance: BRSR assurance; ESG frameworks; Climate risk
- Forensic accounting: Fraud investigation; Evidence collection; Expert reports
? Data analytics in audit helps | test entire populations | avoid evidence | replace judgement | skip planning | 0 | Analytics can test full data sets.
? BRSR Core assurance is required for | all companies | top listed companies in phases | banks only | small companies | 1 | SEBI phases it in by market capitalisation.
~ What is forensic accounting? | Accounting work used in investigations and disputes.

@ ca-x4
# Business income and capital gains | Computing complex income
- Profits and gains of business: Specific deductions; Depreciation on block of assets; Section 43B and disallowances
- Capital gains: Cost inflation index; Exemptions; Special transactions
- Other sources and clubbing: Deemed income; Gifts under section 56; Clubbing provisions
? Depreciation under income tax is allowed on | individual assets | block of assets | cash | land | 1 | WDV on the block of assets.
? Gifts above ₹50,000 from non-relatives are taxed as | capital gains | income from other sources | salary | exempt | 1 | Section 56(2)(x).
~ What is a block of assets? | A group of assets in the same class with the same depreciation rate.
# Assessment and procedures | From return to appeal
- Assessment: Self assessment; Scrutiny and best judgement; Reassessment
- Penalties and prosecution: Penalty for under-reporting; Prosecution provisions; Settlement and dispute resolution
- Appeals and revision: CIT (Appeals); ITAT; Revision by the Commissioner
? Appeals against the Assessing Officer's order first go to | ITAT | CIT (Appeals) | High Court | Supreme Court | 1 | The first appeal lies to the Commissioner (Appeals).
? Faceless assessment means | no assessment | assessment without physical interface | assessment by courts | self assessment only | 1 | Proceedings run electronically.
! Explain the appellate structure under income tax. | Commissioner (Appeals) or JCIT (Appeals); Income Tax Appellate Tribunal, the final fact-finding authority; High Court on substantial questions of law; Supreme Court
~ What is reassessment? | Reopening a completed assessment for income that escaped tax.
# Transfer pricing | Related party pricing
- Transfer pricing: Associated enterprises; International transactions; Arm's length price
- Methods: CUP, resale price and cost plus; TNMM and profit split; Documentation
- Advance pricing agreements and safe harbour: APA; Safe harbour rules; Secondary adjustment
? The most widely used TP method in India is | CUP | TNMM | profit split | resale price | 1 | TNMM is the most applied method.
? An APA fixes | tax rates | the ALP method for future years | GST | customs duty | 1 | It agrees the method and price in advance.
~ What is arm's length price? | The price unrelated parties would charge.
# International taxation | Non-residents and treaties
- Taxation of non-residents: Business connection; Royalty and fees for technical services; Equalisation levy
- Double taxation relief: Section 90 and 91; DTAA and tax credit; Permanent establishment
- Anti-avoidance: GAAR; Place of effective management; BEPS
? PE stands for | personal exemption | permanent establishment | public enterprise | primary entity | 1 | A fixed place of business through which business is carried on.
? GAAR targets | small businesses | impermissible avoidance arrangements | exports | exempt income | 1 | It denies tax benefits of impermissible arrangements.
! Explain permanent establishment. | A fixed place of business through which an enterprise carries on business; Includes branch, office, factory; Agency PE through dependent agents; Business profits are taxable in the source state only through a PE
~ What is a DTAA? | A double taxation avoidance agreement between two countries.
# Tax planning | Planning and new regime
- Tax planning concepts: Tax planning, avoidance and evasion; Business restructuring; Choice of form of business
- Corporate tax regimes: Concessional rates; Minimum alternate tax; Tax on distributed income
- Recent developments: New tax regime for individuals; Finance Act changes; The Income-tax Act, 2025
? Tax evasion is | legal | illegal | encouraged | the same as planning | 1 | Evasion breaks the law.
? MAT applies to companies on | taxable income | book profit | turnover | dividends | 1 | Minimum alternate tax is on book profit.
~ Which Act replaced the Income-tax Act, 1961 from 1 April 2026? | The Income-tax Act, 2025.

@ ca-x5
# GST levy and supply | The charge in depth
- Supply under GST: Schedules I to III; Composite and mixed supplies; Supply without consideration
- Levy and exemptions: Rates and exemptions; Reverse charge; Composition levy
- Time and value of supply: Time of supply; Valuation rules; Related party valuation
? Supply between related persons without consideration is in | Schedule I | Schedule II | Schedule III | Schedule IV | 0 | Schedule I treats it as supply.
? Schedule III lists | taxable services | activities neither goods nor services | exports | imports | 1 | Such activities are outside GST.
~ What is the value of supply generally? | The transaction value.
# Input tax credit and place of supply | Credits and where supply happens
- Input tax credit: Conditions and time limits; Apportionment and blocked credits; ISD
- Place of supply: Goods; Services; Import and export
- Registration: Compulsory registration; Casual and non-resident persons; Amendment and cancellation
? Place of supply determines whether a supply is | taxable or exempt | inter or intra state | export | import | 1 | It decides IGST versus CGST plus SGST.
? ISD stands for | input service distributor | inter-state dealer | input supply document | integrated service duty | 0 | An office distributing credit of input services.
! State the conditions for claiming input tax credit. | Possession of a tax invoice; Receipt of goods or services; Tax actually paid to the government; Return filed and details reflected for the recipient
~ What is a zero rated supply? | Exports and supplies to SEZ units.
# GST procedures | Invoices, returns and refunds
- Tax invoice and e-invoice: Contents of invoice; Credit and debit notes; E-way bill
- Returns and payment: GSTR-1 and GSTR-3B; Electronic ledgers; Interest and late fee
- Refunds and assessment: Refunds of ITC; Assessment and audit; Demands and recovery
? An e-way bill is required for movement of goods above | ₹10,000 | ₹50,000 | ₹1 lakh | ₹5 lakh | 1 | Above ₹50,000 in value.
? GSTR-1 reports | outward supplies | input tax | annual return | refunds | 0 | It reports outward supplies.
~ What is GSTR-3B? | A summary return with tax payment.
# Customs | Duties on imports and exports
- Customs law basics: Levy and exemption; Types of duty; Classification
- Valuation: Customs valuation rules; Transaction value; Inclusions and exclusions
- Procedures: Importation and exportation; Warehousing; Duty drawback
? Basic customs duty is levied under | the Customs Act, 1962 | the GST Act | FEMA | the Income-tax Act | 0 | Section 12 of the Customs Act.
? Duty drawback refunds duty on | goods consumed in India | inputs of exported goods | services | imports kept in India | 1 | It refunds duty on inputs used in exports.
~ What is a bonded warehouse? | A place where imported goods are stored without paying duty.
# Foreign trade policy | Export promotion
- Foreign Trade Policy: Objectives; Export promotion schemes; Duty exemption schemes
- Export related GST: Exports under LUT; Refund of IGST; Deemed exports
- Dispute resolution: Appeals under GST; Appellate tribunal; Advance rulings
? Exports under LUT mean | exports with payment of IGST | exports without payment of IGST | imports | exempt supplies | 1 | A letter of undertaking allows exports without IGST.
? An advance ruling under GST is given by | the High Court | the Authority for Advance Ruling | the GST Council | RBI | 1 | AAR rules on questions before the supply.
! Explain the options for refund on exports under GST. | Export under LUT without paying IGST and claim refund of unused ITC; Or pay IGST and claim refund of the IGST paid; Shipping bill treated as refund claim for goods; Refunds must be claimed within the time limit
~ What is a deemed export? | Supplies notified as exports though goods do not leave India.

@ ca-x6
# Case study approach | How Integrated Business Solutions is set
- Paper pattern: Open book multidisciplinary case studies; Four hours; Integrates Final subjects
- Reading a case: Identifying issues; Linking subjects; Time management
- Writing answers: Structure and headings; Quantitative support; Recommendations
? Integrated Business Solutions is | a closed book objective paper | an open book case study paper | an oral test | a project report | 1 | It tests multidisciplinary case studies, open book.
? The best first step in a case study is to | write the answer | identify issues and requirements | calculate everything | skip the facts | 1 | Read the requirement, then identify the issues.
~ How long is the IBS paper? | Four hours.
# Strategic management in cases | Strategy questions within cases
- Strategic analysis: Environmental scanning; Industry analysis; Internal capabilities
- Strategic choices: Growth strategies; Turnaround and divestment; Blue ocean strategy
- Implementation: Structure and culture; Change management; Strategic control
? A turnaround strategy is used when a business | is growing fast | is declining | has no competitors | is a monopoly | 1 | It reverses decline.
? Blue ocean strategy creates | competition in crowded markets | uncontested market space | price wars | cost leadership only | 1 | It makes competition irrelevant.
~ What is strategic control? | Tracking whether strategy is working and adjusting it.
# Financial and reporting issues in cases | Accounting and finance angles
- Reporting issues: Revenue and leases in cases; Impairment and fair value; Consolidation issues
- Financial decisions: Valuation and funding; Risk and hedging; Mergers
- Performance measures: Ratios; EVA; Balanced scorecard
? EVA equals | NOPAT − (capital employed × WACC) | net profit − dividends | sales − costs | EBIT − interest | 0 | Economic value added.
? The balanced scorecard has how many perspectives? | Two | Three | Four | Five | 2 | Financial, customer, internal process, learning and growth.
! Explain EVA and why it matters. | NOPAT less a charge for capital; Shows value created above the cost of capital; Links managers to shareholder value; Used in performance measurement
~ What are the four balanced scorecard perspectives? | Financial, customer, internal business process, learning and growth.
# Tax and audit issues in cases | Compliance angles
- Direct tax issues: Business restructuring; International transactions; Tax planning options
- Indirect tax issues: GST on business models; ITC planning; Customs in supply chains
- Audit and ethics issues: Audit risks in cases; Ethical dilemmas; Reporting responsibilities
? An ethical dilemma in a case should be resolved by | ignoring it | applying the fundamental principles and safeguards | following the client | avoiding disclosure | 1 | Use the Code's framework.
? Restructuring for tax must avoid | planning | impermissible avoidance under GAAR | mergers | depreciation | 1 | GAAR denies benefits of impermissible arrangements.
~ What framework resolves ethical threats? | Identify threats, evaluate them and apply safeguards.
# Writing the answer | Scoring in case studies
- Presentation: Clear headings; Assumptions stated; Working notes
- Recommendations: Options and evaluation; Final advice; Implementation steps
- Practice plan: Past case studies; Timed practice; Review with model answers
? In case answers, assumptions should be | hidden | stated clearly | avoided entirely | written in pencil | 1 | Examiners credit reasonable stated assumptions.
? A good recommendation should be | vague | specific and justified | long | copied from the case | 1 | Specific, justified and actionable.
! How should you structure a case study answer? | Identify the issue and relevant facts; State the applicable principle or law; Apply it with workings; Conclude with a clear recommendation
~ What earns marks in case studies? | Relevant analysis, application and a clear recommendation.
`);
