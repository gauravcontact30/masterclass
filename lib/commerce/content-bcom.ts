import { parseCourse } from "./parse";

/*
 * B.Com: the core subjects most Indian universities teach under the UGC framework, unit by unit (five units each, as
 * most syllabi run), with questions and answers written by us. Format: ./parse.ts. Read on the server only
 * (lib/server/exam-lab.ts). Universities differ in names, order and detail; the lab asks learners to match units with
 * their own university's syllabus.
 */
export default parseCourse(`
@ bc-fa
# Unit 1 · Accounting framework | What accounting is and its rules
- Meaning and objectives of accounting: Book-keeping and accounting; Users of accounting information; Branches of accounting
- Accounting principles: GAAP; Concepts such as entity, going concern and accrual; Conventions of consistency, disclosure and conservatism
- Accounting standards: Need for standards; Ind AS and AS in India; IFRS convergence
? The dual aspect concept means every transaction has | one effect | two effects, debit and credit | no effect | three effects | 1 | Assets = Liabilities + Capital always holds.
? Conservatism means | anticipate profits | provide for all possible losses but not anticipated profits | ignore losses | record at market value | 1 | Prudence avoids overstating profit.
~ What is the accounting equation? | Assets = Liabilities + Capital.
# Unit 2 · Recording transactions | Journal to trial balance
- Journal and ledger: Rules of debit and credit; Compound entries; Posting and balancing
- Subsidiary books and cash book: Purchases and sales books; Returns books; Single, double and triple column cash books
- Trial balance and errors: Preparing a trial balance; Types of errors; Rectification and suspense account
? A contra entry appears in the | journal proper | cash book with bank column | sales book | ledger only | 1 | Cash deposited into the bank affects both columns.
? Goods withdrawn by the owner are debited to | purchases account | drawings account | sales account | capital account | 1 | Drawings, with purchases credited.
~ What is a ledger? | The book where accounts are kept by heads.
# Unit 3 · Depreciation and reconciliation | Asset cost and bank agreement
- Depreciation: Meaning and causes; Straight line method; Written down value method
- Provisions and reserves: Provision for doubtful debts; Reserves and their types; Secret reserves
- Bank reconciliation statement: Reasons for difference; Favourable and overdraft balances; Preparation of the statement
? Depreciation under the straight line method is | rising | constant each year | falling | zero | 1 | The same amount is charged every year.
? A provision for doubtful debts is shown | as an asset | as a deduction from debtors | as income | as capital | 1 | It reduces debtors on the balance sheet.
~ Name one cause of depreciation. | Wear and tear.
# Unit 4 · Final accounts | Sole trader statements
- Capital and revenue: Capital and revenue expenditure; Deferred revenue expenditure; Receipts
- Trading and profit and loss account: Gross profit; Net profit; Closing stock
- Balance sheet and adjustments: Outstanding and prepaid items; Accrued income; Depreciation and bad debts
? Prepaid insurance appears as | a liability | a current asset | income | an expense | 1 | It is paid for a future period.
? Carriage inwards is debited to the | profit and loss account | trading account | balance sheet | capital account | 1 | It is a direct expense.
! Explain the purpose of the trading, profit and loss account and balance sheet. | The trading account finds gross profit from buying and selling; The profit and loss account finds net profit after indirect expenses; The balance sheet shows assets, liabilities and capital on a date; Together they show performance and position
~ What is net profit? | Gross profit plus other income minus indirect expenses.
# Unit 5 · Special accounts | Partnership, non-profit and others
- Partnership accounts: Fixed and fluctuating capital; Admission and retirement; Dissolution of a firm
- Non-profit organisations: Receipts and payments account; Income and expenditure account; Balance sheet
- Other accounts: Consignment accounts; Joint venture accounts; Hire purchase and installment basics
? The consignor is the | agent | owner who sends goods | buyer | banker | 1 | The consignee sells on the consignor's behalf.
? An income and expenditure account follows the | cash basis | accrual basis | single entry | memorandum basis | 1 | It records income and expenses of the period.
! Distinguish fixed capital from fluctuating capital. | Under fixed capital, the capital account stays the same and adjustments go to a current account; Under fluctuating capital all adjustments go to the capital account; Fixed capital needs two accounts per partner; Fluctuating capital needs one
~ What is a consignment? | Goods sent to an agent to sell on commission.

@ bc-bom
# Unit 1 · Business and its forms | What a business is
- Nature of business: Meaning and objectives; Business, profession and employment; Social responsibility
- Forms of organisation: Sole proprietorship; Partnership and Hindu undivided family firm; Cooperative society
- Company form: Features of a company; Private and public companies; Choosing a form of organisation
? Unlimited liability is a feature of | a public company | a sole proprietorship | a private company | an LLP | 1 | The owner is personally liable for debts.
? A cooperative society is based on the principle of | profit maximisation | one member one vote | one share one vote | family control | 1 | Democratic management.
~ What is social responsibility of business? | The duty to act in the interest of society.
# Unit 2 · Management and planning | The basics of managing
- Nature of management: Management as an art, science and profession; Levels of management; Functions of management
- Principles of management: Fayol's 14 principles; Taylor's scientific management; Relevance today
- Planning: Nature and importance; Types of plans; Decision making and MBO
? Who gave the 14 principles of management? | F. W. Taylor | Henri Fayol | Peter Drucker | Max Weber | 1 | Fayol's General and Industrial Management.
? MBO was popularised by | Fayol | Peter Drucker | Taylor | Maslow | 1 | Management by objectives, The Practice of Management (1954).
~ Who is called the father of scientific management? | F. W. Taylor.
# Unit 3 · Organising and staffing | Structure and people
- Organising: Process of organising; Formal and informal organisation; Delegation and decentralisation
- Organisation structures: Functional and divisional; Line and staff; Matrix structure
- Staffing: Manpower planning; Recruitment and selection; Training
? Span of control means | the number of levels | the number of subordinates a manager can manage | a department | the chain of command | 1 | The number of people reporting to one manager.
? Delegation transfers | responsibility only | authority, while accountability stays | ownership | all accountability | 1 | Accountability cannot be delegated.
! Distinguish delegation from decentralisation. | Delegation is passing authority from a superior to a subordinate; Decentralisation spreads authority across all levels as a policy; Delegation is a process and decentralisation an outcome; Delegation is needed in every organisation, decentralisation is optional
~ What is a matrix structure? | A structure with both functional and project reporting lines.
# Unit 4 · Directing | Leading and motivating
- Motivation: Maslow's hierarchy; Herzberg's two-factor theory; McGregor's Theory X and Y
- Leadership: Styles of leadership; Qualities of a leader; Leadership theories
- Communication: Process; Barriers; Formal and informal channels
? The highest need in Maslow's hierarchy is | safety | esteem | self-actualisation | social | 2 | Self-actualisation sits at the top.
? Herzberg's hygiene factors | motivate strongly | prevent dissatisfaction | are irrelevant | are only pay | 1 | Hygiene factors remove dissatisfaction, motivators motivate.
~ What does Theory X assume? | People dislike work and must be controlled.
# Unit 5 · Controlling and coordination | Keeping on track
- Controlling: Process of control; Techniques of control; Budgetary control
- Coordination: Meaning and need; Techniques; Coordination as the essence of management
- Change and modern trends: Managing change; Total quality management; Business ethics
? The first step in the control process is | taking corrective action | setting standards | measuring performance | comparing | 1 | Standards come first.
? TQM focuses on | short-term profit | continuous improvement and customer satisfaction | cost cutting only | inspection only | 1 | Quality across the whole organisation.
! Explain the steps of the control process. | Set performance standards; Measure actual performance; Compare with standards; Analyse deviations; Take corrective action
~ Why is coordination called the essence of management? | Every function needs it to align efforts.

@ bc-bmath
# Unit 1 · Ratio, proportion and percentages | Basic business arithmetic
- Ratio and proportion: Simplifying ratios; Direct and inverse proportion; Partnership sharing
- Percentages: Percentage change; Profit and loss; Discount and markup
- Averages and mixtures: Simple and weighted average; Alligation; Applications
? If cost is ₹80 and selling price ₹100, profit percentage is | 20% | 25% | 80% | 10% | 1 | 20 / 80 × 100 = 25%.
? Divide ₹600 in the ratio 1:2 | 200 and 400 | 300 and 300 | 100 and 500 | 150 and 450 | 0 | 600 × 1/3 and 600 × 2/3.
~ What is markup? | Amount added to cost to get the selling price.
# Unit 2 · Interest and annuities | Money over time
- Simple and compound interest: Formulae; Effective rate; Depreciation by compound rate
- Annuities: Present and future value; Sinking fund; Loan amortisation and EMI
- Discounting: Bills discounting; Banker's discount; True discount
? Simple interest on ₹1,000 at 10% for 2 years is | ₹100 | ₹200 | ₹210 | ₹1,200 | 1 | PRT/100 = 1,000 × 10 × 2 / 100.
? Compound amount of ₹1,000 at 10% for 2 years is | ₹1,200 | ₹1,210 | ₹1,100 | ₹1,221 | 1 | 1,000 × 1.1² = 1,210.
! Explain EMI and its formula. | EMI is the equal monthly instalment that repays a loan with interest; EMI = P × r × (1 + r)^n / [(1 + r)^n − 1]; P is the loan, r the monthly rate and n the number of months; Early EMIs carry more interest
~ What is a sinking fund? | A fund built by regular deposits to repay a future liability.
# Unit 3 · Matrices and determinants | Linear algebra for business
- Matrices: Types and operations; Transpose; Applications in business
- Determinants: Properties; Minors and cofactors; Inverse of a matrix
- Linear equations: Cramer's rule; Matrix inverse method; Input-output basics
? The determinant of [[3, 2], [1, 4]] is | 10 | 14 | 12 | 2 | 0 | 3 × 4 − 2 × 1 = 10.
? A matrix with determinant zero is | invertible | singular | identity | diagonal | 1 | It has no inverse.
~ What is a square matrix? | A matrix with equal numbers of rows and columns.
# Unit 4 · Calculus for business | Rates of change
- Differentiation: Rules of differentiation; Marginal cost and revenue; Elasticity
- Maxima and minima: First and second derivative tests; Profit maximisation; Cost minimisation
- Integration: Basic integrals; Total cost from marginal cost; Consumer surplus
? If total cost C = 50 + 4x, marginal cost is | 50 | 4 | 4x | 54 | 1 | dC/dx = 4.
? At a maximum, the second derivative is | positive | negative | zero always | undefined | 1 | Negative second derivative means a maximum.
~ What is marginal revenue? | The derivative of total revenue with respect to quantity.
# Unit 5 · Linear programming | Optimising with constraints
- Formulation: Decision variables; Objective function; Constraints
- Graphical method: Feasible region; Corner points; Optimal solution
- Applications: Product mix; Diet and blending problems; Limitations
? The optimal solution of an LPP lies at | the origin always | a corner point of the feasible region | outside the region | the centre | 1 | The corner point theorem.
? Non-negativity constraints mean variables are | negative | zero or positive | integers | fractions | 1 | Quantities cannot be negative.
! State the steps of the graphical method of LPP. | Formulate the objective and constraints; Plot each constraint; Identify the feasible region; Find the corner points; Evaluate the objective at each and pick the best
~ What is a feasible region? | The area meeting all constraints.

@ bc-comm
# Unit 1 · Communication basics | How communication works
- Nature of communication: Meaning and importance; Process and elements; Communication models
- Types of communication: Verbal and non-verbal; Formal and informal; Upward, downward and lateral
- The grapevine: Features; Advantages and limits; Managing rumours
? Feedback in communication comes from the | sender | receiver | channel | noise | 1 | The receiver's response completes the cycle.
? The grapevine is | formal communication | informal communication | written policy | a report | 1 | It is the informal network.
~ What is noise in communication? | Anything that distorts the message.
# Unit 2 · Barriers and effective communication | Getting the message across
- Barriers: Semantic barriers; Psychological barriers; Organisational barriers
- 7 Cs of communication: Clarity and conciseness; Completeness and correctness; Courtesy, consideration and concreteness
- Listening: Types of listening; Active listening; Barriers to listening
? Which is one of the 7 Cs? | Complexity | Clarity | Confusion | Criticism | 1 | Clarity, conciseness, completeness, correctness, courtesy, consideration, concreteness.
? Semantic barriers arise from | noise | different meanings of words | status | emotions | 1 | Words interpreted differently.
! Explain the barriers to effective communication. | Semantic barriers from language and jargon; Psychological barriers such as attitude and emotions; Organisational barriers like hierarchy and rules; Physical barriers such as noise and distance; Remedies: clear language, feedback and active listening
~ What is active listening? | Listening with full attention and feedback.
# Unit 3 · Business letters | Writing for business
- Letter layout: Parts of a letter; Block and modified block formats; Tone
- Types of letters: Enquiry, order and complaint letters; Sales letters; Collection letters
- Job application: Cover letter; Résumé; Follow-up
? A letter asking for information about a product is | an order letter | an enquiry letter | a complaint letter | a collection letter | 1 | It seeks information.
? In the full block format all lines start | centred | at the left margin | at the right | indented | 1 | Everything is left aligned.
~ What is a cover letter? | A letter sent with a résumé to apply for a job.
# Unit 4 · Reports and meetings | Formal business writing
- Reports: Types of reports; Structure; Writing steps
- Meetings: Notice and agenda; Minutes; Conduct of meetings
- Memos and circulars: Memo format; Circulars and notices; Press releases
? Minutes record | the future plan | what was decided at a meeting | personal notes | invitations | 1 | They are the official record.
? An agenda lists | decisions taken | items to be discussed | attendees' salaries | votes | 1 | It is sent with the notice.
~ What is a memo? | A short internal written message.
# Unit 5 · Modern business communication | Presentations and digital tools
- Presentations: Planning a presentation; Visual aids; Delivery
- Digital communication: Email etiquette; Video conferencing; Social media for business
- Interviews and group discussions: Preparing for interviews; Group discussion skills; Body language
? A good email subject line should be | blank | specific and short | in capitals | very long | 1 | It tells the reader what the email is about.
? Eye contact in a presentation shows | nervousness | confidence and engagement | rudeness | boredom | 1 | It builds connection.
! State the essentials of a good presentation. | Know the audience and purpose; Clear structure with opening, body and close; Simple visuals; Practise delivery and timing; Invite questions
~ What is netiquette? | Etiquette for online communication.

@ bc-law
# Unit 1 · Indian Contract Act, 1872 | Essentials of a contract
- Contract and agreement: Offer and acceptance; Consideration; Capacity to contract
- Free consent: Coercion; Undue influence; Fraud, misrepresentation and mistake
- Void agreements: Agreements in restraint of trade; Wagering agreements; Contingent contracts
? An agreement without consideration is generally | valid | void | voidable | illegal | 1 | Section 25, subject to exceptions.
? A wagering agreement is | valid | void | voidable | enforceable | 1 | Section 30 declares it void.
~ What is free consent? | Consent not caused by coercion, undue influence, fraud, misrepresentation or mistake.
# Unit 2 · Performance and breach | Ending contracts
- Performance: Who must perform; Time and place; Reciprocal promises
- Discharge: By performance, agreement and impossibility; By breach; Doctrine of frustration
- Remedies: Damages under section 73; Specific performance; Quantum meruit
? Damages for breach are governed by | Hadley v Baxendale principles | Carlill v Carbolic | Mohori Bibee | Salomon v Salomon | 0 | Damages for losses arising naturally or within contemplation.
? Quantum meruit means | as much as earned | let the buyer beware | by itself | void | 0 | Payment for work done.
~ What is anticipatory breach? | Refusal to perform before the due date.
# Unit 3 · Special contracts | Indemnity, guarantee, bailment, agency
- Indemnity and guarantee: Meaning; Rights of the surety; Discharge of the surety
- Bailment and pledge: Bailor and bailee; Lien; Pledge
- Agency: Creation; Duties and rights; Termination
? In bailment, the person who delivers goods is the | bailee | bailor | agent | surety | 1 | The bailor delivers, the bailee receives.
? An agent acts on behalf of the | third party | principal | court | surety | 1 | The principal authorises the agent.
! Distinguish indemnity from guarantee. | Indemnity has two parties, guarantee three; Indemnity liability is primary, a surety's is secondary; Indemnity protects against loss, guarantee secures performance of a debt; Guarantee arises from an existing debt
~ What is lien? | The right to retain goods until payment.
# Unit 4 · Sale of Goods Act, 1930 | Sale of goods
- Contract of sale: Sale and agreement to sell; Goods and price; Formalities
- Conditions and warranties: Express and implied; Caveat emptor; Exceptions
- Unpaid seller and auction: Rights of unpaid seller; Transfer of title; Auction sales
? Goods that are to be manufactured after the contract are | existing goods | future goods | specific goods | ascertained goods | 1 | Future goods are made or acquired later.
? Sale by description implies a condition that goods | are cheap | correspond with the description | are new | are insured | 1 | Section 15.
~ What is an auction sale? | Sale by public bidding to the highest bidder.
# Unit 5 · Other business laws | Partnership, LLP and consumers
- Indian Partnership Act, 1932: Nature of partnership; Rights and duties of partners; Dissolution
- LLP Act, 2008: Features of LLP; Formation; Differences from partnership
- Consumer Protection Act, 2019: Consumer rights; Consumer commissions; Product liability
? Under the Consumer Protection Act 2019, a district commission hears complaints up to | ₹10 lakh | ₹50 lakh | ₹1 crore | ₹10 crore | 1 | The pecuniary limit was revised to ₹50 lakh by the 2021 rules.
? Partners in a general partnership have | limited liability | unlimited liability | no liability | joint liability only for taxes | 1 | Their liability is unlimited and joint.
! State the rights of consumers under the Consumer Protection Act, 2019. | Right to be protected against hazardous goods; Right to information; Right to choose; Right to be heard and to seek redressal; Right to consumer awareness
~ What does LLP stand for? | Limited Liability Partnership.

@ bc-eco
# Unit 1 · Introduction and demand | Economics for business
- Nature of economics: Definitions; Micro and macro; Scarcity and choice
- Demand: Law of demand; Determinants; Movements and shifts
- Elasticity of demand: Price elasticity; Income and cross elasticity; Measurement
? A rise in income increases demand for | inferior goods | normal goods | Giffen goods | all goods | 1 | Normal goods have positive income elasticity.
? Demand for necessities is usually | elastic | inelastic | perfectly elastic | zero | 1 | Consumers buy them whatever the price.
~ What is cross elasticity? | Response of demand for one good to the price of another.
# Unit 2 · Consumer behaviour | How consumers choose
- Utility analysis: Total and marginal utility; Law of diminishing marginal utility; Consumer equilibrium
- Indifference curves: Properties; Budget line; Consumer equilibrium
- Consumer surplus: Meaning; Measurement; Uses
? Indifference curves are | concave | convex to the origin | straight lines | vertical | 1 | Diminishing marginal rate of substitution.
? Consumer equilibrium in cardinal analysis is where | MU equals price | TU is maximum | MU is zero | price is zero | 0 | MU/P equal across goods.
~ What is consumer surplus? | What a consumer is willing to pay minus what they pay.
# Unit 3 · Production and cost | Making goods
- Production function: Short and long run; Law of variable proportions; Returns to scale
- Cost: Fixed and variable; Average and marginal; Long run average cost
- Revenue: Total, average and marginal revenue; Revenue under competition; Revenue under monopoly
? Under increasing returns to scale, output rises | less than inputs | more than inputs | equal to inputs | not at all | 1 | Doubling inputs more than doubles output.
? The long run average cost curve is | U-shaped | vertical | a straight line | L-shaped only | 0 | Economies then diseconomies of scale.
! Explain the three stages of the law of variable proportions. | Stage I: increasing returns, MP rising; Stage II: diminishing returns, rational stage; Stage III: negative returns, MP below zero; Firms operate in stage II
~ What is marginal cost? | The cost of one more unit.
# Unit 4 · Markets and pricing | Market structures
- Perfect competition: Features; Equilibrium; Supply curve
- Monopoly and monopolistic competition: Features; Price and output; Selling costs
- Oligopoly and pricing: Features; Collusion; Pricing methods
? Product differentiation is a feature of | perfect competition | monopolistic competition | pure monopoly | perfect oligopoly | 1 | Firms sell similar but differentiated products.
? A cartel is a form of | perfect competition | collusive oligopoly | monopsony | free trade | 1 | Firms agree on prices or output.
~ What is a monopoly? | A market with a single seller and no close substitutes.
# Unit 5 · National income and policy | Macro basics
- National income: Concepts; Methods; Difficulties
- Inflation and business cycles: Types of inflation; Effects; Phases of a cycle
- Economic policy: Monetary policy; Fiscal policy; Role of government
? Inflation caused by rising costs is | demand pull | cost push | hyperinflation | deflation | 1 | Higher costs push prices up.
? The RBI's main monetary tool is the | income tax rate | repo rate | GST rate | budget | 1 | The policy repo rate.
! Explain the methods of measuring national income. | Product or value added method: sum of value added; Income method: wages, rent, interest and profit; Expenditure method: C + I + G + (X − M); All three should give the same result
~ What is fiscal policy? | Government policy on taxes and spending.

@ bc-stat
# Unit 1 · Data and presentation | Collecting and showing data
- Statistics and data: Meaning and scope; Primary and secondary data; Methods of collection
- Classification and tabulation: Frequency distribution; Class intervals; Tables
- Diagrams and graphs: Bar and pie charts; Histogram and polygon; Ogives
? Data collected first-hand by the investigator are | secondary data | primary data | census data only | sample data only | 1 | Primary data are original.
? An ogive is a | bar chart | cumulative frequency curve | pie chart | scatter plot | 1 | It is used to find the median graphically.
~ What is a census? | Studying every unit of the population.
# Unit 2 · Averages | Central tendency
- Arithmetic mean: Simple and weighted mean; Properties; Combined mean
- Median and mode: Calculation in series; Quartiles and percentiles; Graphical location
- Geometric and harmonic mean: Calculation; Uses; Relationship between means
? The median of 3, 7, 5, 9, 1 is | 5 | 7 | 3 | 25 | 0 | Arranged: 1, 3, 5, 7, 9.
? For positive values, the relationship of means is | AM ≥ GM ≥ HM | HM ≥ GM ≥ AM | GM ≥ AM ≥ HM | all equal always | 0 | Equality only when all values are equal.
~ What is the mode? | The most frequent value.
# Unit 3 · Dispersion and skewness | Spread and shape
- Measures of dispersion: Range and quartile deviation; Mean deviation; Standard deviation
- Relative measures: Coefficient of variation; Coefficient of range; Uses in comparison
- Skewness and kurtosis: Karl Pearson's coefficient; Bowley's coefficient; Kurtosis
? The standard deviation of 2, 2, 2, 2 is | 2 | 0 | 1 | 4 | 1 | No variation.
? A lower coefficient of variation means | more variability | more consistency | higher mean | skewness | 1 | Lower CV is more consistent.
! Explain the difference between absolute and relative measures of dispersion. | Absolute measures are in the units of the data, such as range and standard deviation; Relative measures are pure numbers, such as coefficient of variation; Relative measures compare series in different units; Absolute measures describe a single series
~ What is kurtosis? | The peakedness of a distribution.
# Unit 4 · Correlation and regression | Relationships between variables
- Correlation: Scatter diagram; Karl Pearson's coefficient; Spearman's rank correlation
- Regression: Regression lines; Regression coefficients; Estimation
- Probable error: Meaning; Interpretation; Limits
? If r = 0, the variables are | perfectly related | not linearly correlated | negatively related | identical | 1 | No linear relationship.
? The two regression lines intersect at | the origin | the means of X and Y | the medians | the modes | 1 | At (x̄, ȳ).
~ What does Spearman's coefficient use? | Ranks.
# Unit 5 · Index numbers, time series and probability | Change over time
- Index numbers: Laspeyres and Paasche; Fisher's ideal index; Cost of living index
- Time series: Components; Moving averages; Least squares trend
- Probability: Basic theorems; Conditional probability; Binomial and normal basics
? Fisher's index is the | arithmetic mean of Laspeyres and Paasche | geometric mean of Laspeyres and Paasche | sum of both | difference | 1 | It satisfies time and factor reversal tests.
? Seasonal variation is a component of | probability | time series | index numbers | correlation | 1 | It repeats within a year.
! Explain the components of a time series. | Secular trend: the long-term movement; Seasonal variation within a year; Cyclical variation over several years; Irregular variation from random events
~ What is the probability of an impossible event? | 0.

@ bc-corp
# Unit 1 · Shares and debentures | Issuing company securities
- Issue of shares: Issue at par and premium; Pro-rata allotment; Calls in arrears and advance
- Forfeiture and reissue: Forfeiture entries; Reissue at discount; Capital reserve
- Debentures: Issue of debentures; Redemption methods; Debenture redemption reserve
? Profit on reissue of forfeited shares is transferred to | general reserve | capital reserve | securities premium | P&L | 1 | It is a capital profit.
? Calls in advance carry interest at most | 6% | 10% | 12% | 18% | 2 | Table F allows up to 12% a year.
~ What is a pro-rata allotment? | Allotting shares in proportion to applications.
# Unit 2 · Company final accounts | Schedule III statements
- Schedule III: Balance sheet format; Statement of profit and loss; Notes to accounts
- Managerial remuneration and dividends: Limits on remuneration; Dividend rules; Interim and final dividend
- Profit prior to incorporation: Time and sales ratio; Treatment of pre-incorporation profit; Treatment of loss
? Profit prior to incorporation is transferred to | general reserve | capital reserve | revenue reserve | P&L | 1 | It is not available for dividend.
? Under Schedule III, current liabilities include | share capital | trade payables | long-term borrowings | reserves | 1 | Trade payables are current.
~ What is interim dividend? | Dividend declared between two AGMs.
# Unit 3 · Valuation | Goodwill and shares
- Valuation of goodwill: Average profit method; Super profit method; Capitalisation method
- Valuation of shares: Net asset method; Yield method; Fair value
- Factors affecting value: Earnings; Risk; Dividend policy
? Super profit is | total profit | actual profit minus normal profit | normal profit | dividend | 1 | It is profit above the normal return.
? The net asset method values shares by | earnings | net assets divided by number of shares | dividends only | market price | 1 | Intrinsic value per share.
! Explain the methods of valuing goodwill. | Average profit method: average profits × number of years' purchase; Super profit method: super profit × years' purchase; Capitalisation method: capitalised profits minus net assets; Choice depends on purpose and data
~ What is the yield method? | Valuing shares by expected return compared with normal return.
# Unit 4 · Amalgamation and reconstruction | Combining companies
- Amalgamation: Merger and purchase; Purchase consideration; Entries in both books
- Absorption and external reconstruction: Absorption; External reconstruction; Accounting
- Internal reconstruction: Reduction of capital; Alteration of capital; Capital reduction account
? Purchase consideration paid by the transferee company is credited in the transferor's | realisation account | capital reserve | P&L | cash book | 0 | It is shown in the realisation account.
? Reduction of capital requires approval of the | shareholders only | tribunal | auditor | RBI | 1 | Section 66 requires NCLT approval.
~ What is absorption? | One existing company taking over another.
# Unit 5 · Holding companies and liquidation | Groups and winding up
- Holding company accounts: Consolidated balance sheet; Minority interest; Cost of control
- Liquidation: Statement of affairs; Liquidator's final statement; Order of payment
- Bank and insurance company accounts: Bank formats; Insurance formats; Key items
? Preferential creditors are paid | after shareholders | before unsecured creditors | last | never | 1 | They rank ahead of unsecured creditors.
? Minority interest is shown in | the holding company's books only | the consolidated balance sheet | the subsidiary's P&L | the cash book | 1 | It appears in consolidated statements.
! State the order of payment in liquidation. | Liquidation expenses and secured creditors; Preferential creditors; Unsecured creditors; Preference shareholders; Equity shareholders
~ What is a holding company? | A company that controls another company.

@ bc-claw
# Unit 1 · Introduction to companies | What a company is
- Meaning and features: Separate legal entity; Perpetual succession; Limited liability
- Types of companies: Private, public and one person; Government and foreign companies; Section 8 companies
- Lifting the corporate veil: Meaning; Statutory cases; Judicial cases
? Salomon v Salomon established | the doctrine of ultra vires | separate legal personality of a company | indoor management | caveat emptor | 1 | A company is distinct from its members.
? A section 8 company promotes | profit for members | charitable objects | foreign trade | banking | 1 | It may not pay dividends.
~ What is perpetual succession? | A company continues regardless of changes in members.
# Unit 2 · Formation and documents | Incorporation
- Incorporation: Promoters; Procedure; Certificate of incorporation
- Memorandum of association: Clauses; Alteration; Ultra vires
- Articles of association: Contents; Alteration; Constructive notice and indoor management
? The object clause is part of the | articles | memorandum | prospectus | register | 1 | It states the company's objects.
? An act ultra vires the memorandum is | valid | void | voidable | ratifiable by members | 1 | It cannot be ratified.
~ Who is a promoter? | The person who forms the company.
# Unit 3 · Capital and securities | Raising funds
- Prospectus: Contents; Shelf and red herring prospectus; Misstatement liability
- Share capital: Kinds of shares; Allotment; Transfer and transmission
- Debentures and charges: Types of debentures; Charges; Registration
? A red herring prospectus does not contain | the company name | complete price and quantity details | business details | risks | 1 | Price and quantity are left out.
? Transmission of shares happens on | sale | death or insolvency | gift | bonus | 1 | It happens by operation of law.
! Distinguish transfer from transmission of shares. | Transfer is a voluntary act of a member; Transmission happens by operation of law on death or insolvency; Transfer needs a transfer deed and stamp duty; Transmission needs evidence such as a succession certificate
~ What is a shelf prospectus? | One prospectus for several issues over a period.
# Unit 4 · Management and meetings | Running a company
- Directors: Appointment; Disqualifications; Powers and duties
- Key managerial personnel: CEO, CFO and company secretary; Managing director; Remuneration
- Meetings: Statutory meetings; AGM and EGM; Resolutions
? A special resolution needs votes in favour of at least | half | three times the votes against | two thirds | all | 1 | Section 114(2).
? The maximum number of directors in a company without a special resolution is | 7 | 12 | 15 | 21 | 2 | 15, more with a special resolution.
~ What is an ordinary resolution? | Passed by a simple majority.
# Unit 5 · Winding up and governance | Ending a company
- Winding up: By tribunal; Voluntary winding up under IBC; Consequences
- Insolvency and Bankruptcy Code: Corporate insolvency resolution; Liquidation; Role of NCLT
- Corporate governance: Independent directors; Audit committee; Whistle blower mechanism
? Corporate insolvency resolution under IBC is overseen by | the High Court | NCLT | SEBI | RBI | 1 | The National Company Law Tribunal.
? An audit committee must have a majority of | executive directors | independent directors | shareholders | auditors | 1 | Section 177.
! Explain the role of independent directors. | Bring objective judgement to the board; Protect minority shareholders; Oversee related party transactions; Serve on key committees
~ What does IBC stand for? | Insolvency and Bankruptcy Code, 2016.

@ bc-cost
# Unit 1 · Introduction to costing | Cost concepts
- Cost accounting: Meaning and objectives; Cost and financial accounting; Installation of a costing system
- Elements of cost: Material, labour and expenses; Prime cost; Cost sheet
- Classification of costs: Fixed and variable; Direct and indirect; Controllable and uncontrollable
? Prime cost includes | overheads | direct material, labour and expenses | selling costs | profit | 1 | Prime cost is total direct cost.
? A cost centre is | a unit of output | a location or activity to which costs are charged | profit | the factory only | 1 | Costs are collected by cost centres.
~ What is a cost unit? | A unit of product or service in which costs are measured.
# Unit 2 · Materials | Control and pricing
- Material control: Purchase procedure; Store records; ABC analysis
- Inventory levels: Reorder level; Minimum and maximum levels; EOQ
- Pricing issues: FIFO; LIFO; Weighted average
? Reorder level is | maximum consumption × maximum lead time | minimum stock | EOQ | average stock | 0 | It triggers a new order.
? ABC analysis classifies items by | weight | value | colour | supplier | 1 | Category A has the highest value.
~ What is a bin card? | A store record of receipts and issues of a material.
# Unit 3 · Labour and overheads | People and indirect costs
- Labour: Time keeping; Remuneration methods; Labour turnover
- Overheads: Classification; Allocation and apportionment; Absorption
- Machine hour rate: Meaning; Calculation; Uses
? Labour turnover is the rate at which | wages rise | employees leave and are replaced | output rises | overtime grows | 1 | It measures staff change.
? Over-absorption means overheads absorbed are | less than actual | more than actual | equal | zero | 1 | More was absorbed than incurred.
! Explain the machine hour rate. | It is overhead per machine hour; Used where machines dominate production; Calculated by dividing machine overheads by machine hours; Charges products by machine time used
~ What is idle time? | Time paid for but not worked.
# Unit 4 · Job, batch and contract costing | Specific order costing
- Job costing: Features; Job cost sheet; Work in progress
- Batch costing: Features; Economic batch quantity; Uses
- Contract costing: Contract account; Profit on incomplete contracts; Retention money
? Job costing is used where | output is continuous | work is done to customer orders | output is identical | services only | 1 | Each job is costed separately.
? Retention money in contracts is | paid in advance | kept back by the contractee | profit | a reserve | 1 | It is held back as security.
~ What is a work certificate? | A certificate of value of work done on a contract.
# Unit 5 · Process and operating costing | Continuous and service costing
- Process costing: Normal and abnormal loss; Abnormal gain; Equivalent production
- Joint and by-products: Joint costs; Apportionment methods; By-product treatment
- Operating costing: Transport; Hospitals and hotels; Composite units
? Normal loss is | charged to P&L | absorbed by good units | shown as gain | ignored in costing | 1 | It is an expected loss.
? Abnormal gain arises when actual loss is | more than normal | less than normal | equal | zero | 1 | Actual loss below normal.
! Distinguish normal loss from abnormal loss. | Normal loss is expected and unavoidable, abnormal loss is beyond the expected level; Normal loss cost is absorbed by good units; Abnormal loss is valued like good units and written off to costing P&L; Normal loss is uncontrollable, abnormal loss may be controllable
~ What is joint cost? | Cost incurred before joint products separate.

@ bc-tax
# Unit 1 · Basic concepts | The structure of income tax
- Introduction: Constitutional basis; Income-tax Act and rules; Finance Act
- Definitions: Person, assessee and income; Previous year and assessment year; Agricultural income
- Residential status: Individuals; HUFs, firms and companies; Incidence of tax
? An NRI's income earned and received outside India is | taxable in India | not taxable in India | partly taxable | always exempt | 1 | Non-residents are taxed only on Indian income.
? The 'person' under income tax includes | individuals only | individuals, HUFs, companies, firms and others | companies only | government only | 1 | Section 2(31) lists seven kinds of person.
~ What is an assessee? | A person by whom tax is payable.
# Unit 2 · Salaries and house property | Two heads
- Salaries: Basis of charge; Allowances; Perquisites and retirement benefits
- Deductions from salary: Standard deduction; Entertainment allowance; Professional tax
- House property: Annual value; Deductions under section 24; Self-occupied property
? Interest on a home loan for a self-occupied house is deductible up to | ₹50,000 | ₹1,50,000 | ₹2,00,000 | no limit | 2 | Section 24(b) limit for self-occupied property under the old regime.
? Rent-free accommodation from an employer is a | allowance | perquisite | deduction | exemption | 1 | It is a taxable perquisite.
~ What is gratuity? | A retirement benefit for long service.
# Unit 3 · Business, capital gains and other sources | Three heads
- Profits and gains of business: Allowable deductions; Depreciation; Disallowances
- Capital gains: Capital asset; Short and long term; Exemptions
- Other sources: Dividends and interest; Gifts; Deductions
? Land used for agriculture in a rural area is | a capital asset | not a capital asset | stock in trade | a perquisite | 1 | Rural agricultural land is excluded.
? Interest on savings accounts is taxed under | salary | income from other sources | business | capital gains | 1 | With a deduction under 80TTA.
! Distinguish short-term from long-term capital gains. | The holding period decides the type; Listed shares held over 12 months are long term; Most other assets need over 24 months; Long term gains get concessional rates
~ What is a capital asset? | Property of any kind held by the assessee, with exclusions.
# Unit 4 · Deductions and total income | From gross to total income
- Clubbing and set off: Clubbing of income; Set off of losses; Carry forward
- Deductions: Section 80C; Section 80D; Section 80G and 80TTA
- New tax regime: Section 115BAC; Slabs; Deductions not allowed
? The section 80C limit is | ₹1,00,000 | ₹1,50,000 | ₹2,00,000 | ₹50,000 | 1 | Including PPF, ELSS and life insurance.
? Under the new regime most Chapter VI-A deductions are | allowed | not allowed | doubled | halved | 1 | Section 115BAC gives lower rates without most deductions.
~ Is the new tax regime the default? | Yes, for individuals since assessment year 2024-25.
# Unit 5 · Assessment | Paying and filing
- Computation of tax: Total income; Rebate under 87A; Surcharge and cess
- Payment of tax: TDS; Advance tax; Self assessment tax
- Return of income: ITR forms; Due dates; PAN
? Health and education cess is | 2% | 3% | 4% | 5% | 2 | 4% on income tax plus surcharge.
? A PAN has | 8 characters | 10 characters | 12 characters | 15 characters | 1 | Ten alphanumeric characters.
! Explain the procedure to compute tax payable by an individual. | Compute income under each head; Club, set off and find gross total income; Subtract deductions to get total income; Apply slab rates, rebate, surcharge and cess; Subtract TDS and advance tax
~ What is the due date to file ITR for non-audit individuals? | Usually 31 July of the assessment year.

@ bc-gst
# Unit 1 · Introduction to GST | The new indirect tax
- Background: Indirect taxes before GST; Need for GST; 101st Amendment
- Structure: CGST and SGST; IGST and UTGST; GST Council
- GST network: GSTN; GST portal; HSN and SAC codes
? GST replaced taxes including | income tax | excise duty, service tax and VAT | customs duty | wealth tax | 1 | Most central and state indirect taxes.
? HSN codes classify | services | goods | taxpayers | invoices | 1 | Harmonised System of Nomenclature for goods.
~ What does SAC stand for? | Services Accounting Code.
# Unit 2 · Supply and levy | When GST applies
- Supply: Meaning and scope; Composite and mixed supply; Import of services
- Levy and collection: Rates; Reverse charge mechanism; Composition scheme
- Exemptions: Exempt supplies; Nil rated and non-GST supplies; Zero rated supplies
? Under the composition scheme, a dealer | collects tax from customers | cannot collect tax from customers | claims full ITC | exports freely | 1 | Composition dealers cannot charge GST on invoices.
? Alcohol for human consumption is | taxed under GST at 28% | outside GST | exempt | zero rated | 1 | It stays with state excise.
~ What is a nil rated supply? | A supply taxed at 0% rate.
# Unit 3 · Time, place and value | Charging the right tax
- Time of supply: Goods; Services; Reverse charge
- Place of supply: Goods; Services; Inter and intra state
- Value of supply: Transaction value; Inclusions; Valuation rules
? If the supplier and place of supply are in different states, tax is | CGST + SGST | IGST | UTGST | none | 1 | Inter-state supply.
? Value of supply includes | GST itself | incidental expenses charged | pre-supply discounts | nothing extra | 1 | Section 15 includes incidental expenses.
! Explain time of supply of goods. | Earlier of the date of invoice or the last date to issue it; Or the date of receipt of payment where applicable; Special rules for reverse charge and vouchers; It decides when tax is due
~ What is transaction value? | The price actually paid or payable.
# Unit 4 · Input tax credit | Taking credit
- ITC: Eligibility; Conditions; Time limit
- Blocked credits: Section 17(5); Personal use; Motor vehicles
- Matching: GSTR-2B; Reversal; Utilisation order
? ITC of IGST is first used to pay | CGST | IGST | SGST | cess | 1 | IGST credit pays IGST first.
? ITC cannot be claimed without | a tax invoice | a bank account | an auditor | a trade licence | 0 | Possession of the invoice is a condition.
~ What is GSTR-2B? | An auto-drafted ITC statement for the recipient.
# Unit 5 · Procedures | Registration, invoices and returns
- Registration: Threshold; Compulsory registration; Procedure
- Invoices and documents: Tax invoice; Bill of supply; E-invoice and e-way bill
- Returns and payment: GSTR-1, 3B and 9; Payment; Interest and penalties
? A bill of supply is issued for | taxable supplies | exempt supplies or by composition dealers | imports | exports only | 1 | It carries no tax.
? GSTR-9 is the | monthly return | annual return | ITC return | refund form | 1 | Annual return.
! State the documents used under GST. | Tax invoice for taxable supplies; Bill of supply for exempt supplies; Credit and debit notes for changes; E-way bill for movement of goods
~ What is GSTIN? | The 15-character GST identification number.

@ bc-mgmt
# Unit 1 · Management accounting basics | Accounting for managers
- Nature and scope: Meaning; Functions; Management versus financial accounting
- Tools: Financial statement analysis; Budgeting; Marginal costing
- Role of the management accountant: Duties; Reporting; Decision support
? Management accounting is mainly for | external users | internal management | tax authorities | creditors | 1 | It supports managers' decisions.
? Comparative statements compare | two firms | figures over periods | only ratios | budgets only | 1 | Side-by-side figures over years.
~ What is a common-size statement? | A statement showing items as percentages of a total.
# Unit 2 · Ratio analysis | Reading financial statements
- Liquidity ratios: Current ratio; Quick ratio; Cash ratio
- Solvency and turnover ratios: Debt-equity ratio; Interest coverage; Inventory and debtors turnover
- Profitability ratios: Gross and net profit ratio; Return on capital employed; EPS and P/E
? The ideal current ratio is usually | 1:1 | 2:1 | 3:1 | 1:2 | 1 | A traditional rule of thumb.
? Quick ratio excludes | cash | inventory and prepaid expenses | debtors | bank | 1 | Liquid assets exclude stock.
! Explain the limitations of ratio analysis. | Based on historical data; Affected by accounting policies; Ignores qualitative factors; Inflation distorts comparisons; Different firms classify items differently
~ What is ROCE? | EBIT divided by capital employed.
# Unit 3 · Cash flow and funds flow | Movement of funds
- Funds flow statement: Working capital; Sources and uses; Schedule of changes
- Cash flow statement: AS 3 and Ind AS 7; Operating, investing and financing; Direct and indirect methods
- Uses: Liquidity analysis; Planning; Limitations
? Purchase of machinery is a | operating activity | investing activity | financing activity | non-cash item | 1 | It is investing.
? Dividend paid by a company is | operating | investing | financing | not shown | 2 | Financing activity for a non-financial company.
~ What does the indirect method start with? | Net profit before tax.
# Unit 4 · Marginal costing and decisions | Cost-volume-profit
- Marginal costing: Contribution; P/V ratio; Break-even analysis
- Decisions: Make or buy; Key factor; Pricing
- Absorption versus marginal: Stock valuation; Profit differences; Reconciliation
? Contribution is | sales minus fixed cost | sales minus variable cost | profit plus tax | sales minus profit | 1 | Contribution covers fixed costs and profit.
? A key factor limits | profit only | output, such as scarce material | sales tax | dividends | 1 | Rank products by contribution per key factor unit.
~ What is the break-even point? | Sales at which there is no profit and no loss.
# Unit 5 · Budgetary and standard costing | Planning and control
- Budgets: Functional budgets; Cash budget; Flexible budget
- Standard costing: Material variances; Labour variances; Overhead basics
- Responsibility accounting: Responsibility centres; Performance reports; Control
? A cash budget forecasts | profit | receipts and payments | sales only | assets | 1 | It shows expected cash position.
? A profit centre is responsible for | costs only | revenue and costs | investment only | sales only | 1 | It earns revenue and incurs cost.
! Explain the advantages of budgetary control. | Sets clear targets; Coordinates departments; Controls costs through comparison; Fixes responsibility; Improves planning
~ What is a variance? | The difference between standard and actual.

@ bc-audit
# Unit 1 · Introduction to auditing | What audit is
- Meaning and objectives: Detection and prevention of errors and frauds; Expressing an opinion; Advantages
- Types of audit: Statutory and internal audit; Continuous and periodical audit; Interim audit
- Audit process: Planning; Programme; Working papers
? The primary objective of an audit is | detecting fraud | expressing an opinion on financial statements | preparing accounts | tax filing | 1 | Fraud detection is secondary.
? Internal audit is done by | shareholders | the entity's own staff or appointed firm | the government only | customers | 1 | It reviews controls for management.
~ What is continuous audit? | An audit carried on throughout the year.
# Unit 2 · Internal control and vouching | Controls and checks
- Internal control: Internal check; Internal audit; Control in cash and sales
- Vouching: Meaning; Vouching cash and credit transactions; Importance
- Verification and valuation: Verification of assets; Liabilities; Valuation
? Vouching checks | arithmetic accuracy only | entries against documentary evidence | market value | taxes | 1 | It tests authenticity of entries.
? Verification of assets confirms | only cost | existence, ownership and value | sales | profit | 1 | Physical and documentary checking.
! Distinguish vouching from verification. | Vouching checks entries with documents during the year; Verification confirms assets and liabilities on the balance sheet date; Vouching covers transactions, verification covers balances; Vouching is done by audit staff, verification usually by the auditor
~ What is internal check? | Arranging duties so one person's work is checked by another.
# Unit 3 · Company audit | Auditors under the Companies Act
- Appointment: First auditor; Subsequent auditors; Rotation
- Rights and duties: Right of access; Duty to report; Liabilities
- Qualifications and disqualifications: Eligibility; Disqualifications; Removal
? The first auditor of a non-government company is appointed by | shareholders at AGM | the board within 30 days | CAG | the registrar | 1 | Section 139(6).
? An auditor can be removed before the term by | a board resolution | a special resolution with central government approval | the chairman | the CFO | 1 | Section 140(1).
~ Who audits government companies? | Auditors appointed by the CAG.
# Unit 4 · Audit report | Reporting the opinion
- Audit report: Contents; Types of opinions; Signing
- CARO: Applicability; Key clauses; Reporting
- Special audits: Tax audit; Cost audit; Bank audit basics
? A clean report is | qualified | unmodified | adverse | disclaimer | 1 | An unmodified opinion.
? Tax audit is under section | 44AB | 80C | 139 | 143 | 0 | Section 44AB of the Income-tax Act.
! State the types of audit opinions. | Unmodified opinion when statements are fairly presented; Qualified opinion for material but not pervasive issues; Adverse opinion for material and pervasive misstatement; Disclaimer when evidence is insufficient
~ What is CARO? | The Companies (Auditor's Report) Order.
# Unit 5 · Corporate governance | Good governance
- Meaning: Principles; Need; Committees on governance
- Board and committees: Independent directors; Audit committee; Nomination and remuneration committee
- Ethics and CSR: Business ethics; CSR under section 135; Whistle blowing
? CSR spending under section 135 is at least | 1% | 2% of average net profit | 5% | 10% | 1 | Two percent of average net profit of three years.
? SEBI's governance rules for listed companies are in | SEBI LODR Regulations | IBC | FEMA | GST Act | 0 | Listing Obligations and Disclosure Requirements.
~ What is whistle blowing? | Reporting wrongdoing inside an organisation.

@ bc-fm
# Unit 1 · Introduction to finance | Goals and decisions
- Financial management: Meaning and scope; Profit and wealth maximisation; Finance functions
- Time value of money: Compounding; Discounting; Annuities
- Risk and return: Types of risk; Measuring risk; Risk-return trade-off
? The main goal of financial management is | sales growth | shareholder wealth maximisation | tax saving | cost cutting | 1 | Maximising share value.
? The present value of ₹110 receivable in 1 year at 10% is | ₹100 | ₹110 | ₹121 | ₹90 | 0 | 110 / 1.1.
~ What are the three finance decisions? | Investment, financing and dividend decisions.
# Unit 2 · Capital budgeting | Long-term investment
- Methods: Payback; ARR; NPV, IRR and PI
- Cash flows: Relevant cash flows; Depreciation tax shield; Terminal value
- Risk analysis: Sensitivity; Scenario analysis; Decision trees
? The payback method ignores | cash flows before payback | time value and cash flows after payback | initial cost | risk entirely | 1 | It ignores later cash flows and TVM.
? Accept a project if PI is | below 1 | above 1 | zero | negative | 1 | PI above 1 means positive NPV.
! Explain the merits of the NPV method. | Considers the time value of money; Uses all cash flows; Consistent with wealth maximisation; Values are additive
~ What is payback period? | Time taken to recover the initial investment.
# Unit 3 · Cost of capital and structure | Financing decisions
- Cost of capital: Debt; Equity; WACC
- Leverage: Operating; Financial; Combined
- Capital structure: Theories; EBIT-EPS analysis; Optimal structure
? Financial leverage arises from | fixed operating costs | fixed financial charges | variable costs | taxes | 1 | Interest and preference dividends.
? WACC weights are usually | equal | based on market or book values of sources | random | based on age | 1 | Proportions of each source.
~ What is operating leverage? | Effect of fixed operating costs on EBIT.
# Unit 4 · Dividend decisions | Paying shareholders
- Dividend theories: Walter; Gordon; Modigliani-Miller
- Dividend policy: Stable dividends; Factors; Forms of dividends
- Bonus and buyback: Bonus shares; Stock splits; Buyback
? According to MM, in perfect markets dividends are | relevant | irrelevant | taxable only | always paid | 1 | Firm value does not depend on dividends.
? A stock split | increases share capital | reduces face value per share | is a cash dividend | is a loan | 1 | More shares of smaller face value.
! Explain Walter's model. | Links dividends to the firm's return r and cost of capital k; If r > k retain earnings; If r < k pay out; If r = k dividends do not matter
~ What is a stable dividend policy? | Paying a regular dividend each year.
# Unit 5 · Working capital | Short-term finance
- Working capital management: Concepts; Determinants; Operating cycle
- Components: Cash; Receivables; Inventory
- Financing: Trade credit; Bank finance; Commercial paper
? Gross working capital means | current assets | current assets minus current liabilities | fixed assets | equity | 0 | Total current assets.
? Commercial paper is | a long term bond | a short term unsecured promissory note | equity | a bank deposit | 1 | Issued by companies for short-term funds.
! State the determinants of working capital. | Nature and size of business; Production cycle; Credit policy; Seasonality and growth; Operating efficiency
~ What is trade credit? | Credit given by suppliers.

@ bc-bank
# Unit 1 · Banking system | Banks in India
- Banking: Meaning and functions; Types of banks; Structure in India
- Reserve Bank of India: Functions; Monetary policy tools; Regulation
- Commercial banks: Primary functions; Secondary functions; Credit creation
? The central bank of India is | SBI | RBI | NABARD | SEBI | 1 | Reserve Bank of India, set up in 1935.
? CRR is the share of deposits banks keep with | themselves as cash | RBI | the government | SEBI | 1 | Cash reserve ratio is kept with RBI.
~ When was RBI established? | 1 April 1935.
# Unit 2 · Banker and customer | The relationship
- Relationship: General and special relationships; Duties of a banker; Secrecy
- Accounts: Opening accounts; KYC; Types of customers
- Deposits and loans: Types of deposits; Principles of lending; Securities
? KYC stands for | Know Your Customer | Keep Your Cash | Key Yield Credit | Know Your Credit | 0 | Identity checks for customers.
? A banker's lien is | a particular lien | a general lien | no lien | a mortgage | 1 | A general lien over securities.
~ What is a fixed deposit? | Money deposited for a fixed period at a fixed rate.
# Unit 3 · Negotiable instruments | Cheques and bills
- Negotiable Instruments Act: Promissory notes; Bills of exchange; Cheques
- Crossing and endorsement: Types of crossing; Types of endorsement; Payment in due course
- Dishonour: Dishonour of cheques; Section 138; Noting and protest
? A cheque crossed 'account payee' can be | cashed over the counter | credited only to the payee's account | endorsed freely | ignored | 1 | It must go to the payee's account.
? Dishonour of a cheque for insufficient funds is an offence under section | 138 | 80 | 125 | 302 | 0 | Section 138 of the NI Act.
! Explain the types of crossing of cheques. | General crossing: two parallel lines, paid through a bank; Special crossing: the name of a bank between the lines; Account payee crossing: credit only to the payee; Not negotiable crossing limits the title of transferees
~ What is endorsement? | Signing an instrument to transfer it.
# Unit 4 · Modern banking | Digital banking
- E-banking: Internet and mobile banking; UPI; RTGS and NEFT
- Financial inclusion: Jan Dhan Yojana; Payments banks; Small finance banks
- Risk and NPAs: Non-performing assets; SARFAESI Act; Basel norms
? UPI was launched by | RBI | NPCI | SEBI | NABARD | 1 | National Payments Corporation of India, 2016.
? An NPA is a loan overdue for more than | 30 days | 60 days | 90 days | 1 year | 2 | 90-day norm.
~ What is RTGS? | Real Time Gross Settlement for large payments.
# Unit 5 · Insurance | Principles and types
- Insurance principles: Utmost good faith; Insurable interest; Indemnity and subrogation
- Life insurance: Types of policies; Premium; Claims
- General insurance and IRDAI: Fire, marine and health; IRDAI; Bancassurance
? The principle of indemnity does not apply to | fire insurance | life insurance | marine insurance | motor insurance | 1 | Life cannot be valued in money.
? IRDAI regulates | banks | insurance companies | stock exchanges | mutual funds | 1 | Insurance Regulatory and Development Authority of India.
! Explain the principles of insurance. | Utmost good faith: disclose all material facts; Insurable interest in the subject matter; Indemnity: no profit from a loss; Subrogation and contribution; Proximate cause
~ What is subrogation? | The insurer taking over the insured's rights after paying a claim.

@ bc-mkt
# Unit 1 · Marketing concepts | What marketing is
- Nature of marketing: Meaning; Marketing versus selling; Core concepts
- Marketing philosophies: Production and product concepts; Selling concept; Marketing and societal concepts
- Marketing environment: Micro environment; Macro environment; PESTLE
? The societal marketing concept adds | price | society's long-term welfare | production | selling | 1 | It balances profit, customers and society.
? Competitors are part of the | macro environment | micro environment | legal environment | economy | 1 | Micro environment actors.
~ What is a market? | A set of actual and potential buyers.
# Unit 2 · Consumer behaviour and segmentation | Understanding buyers
- Consumer behaviour: Factors; Buying decision process; Types of buying behaviour
- Segmentation: Bases of segmentation; Targeting; Positioning
- Market research: Process; Methods; Uses
? Segmenting by age and income is | psychographic | demographic | geographic | behavioural | 1 | Demographic segmentation.
? The first stage of the buying process is | purchase | need recognition | evaluation | post-purchase | 1 | Problem or need recognition.
~ What is positioning? | Creating a distinct place for a brand in customers' minds.
# Unit 3 · Product and price | Two Ps
- Product: Levels of product; Product life cycle; New product development
- Branding and packaging: Brand equity; Packaging; Labelling
- Pricing: Objectives; Methods; Strategies
? In the growth stage of the PLC, sales | fall | rise rapidly | stay flat | stop | 1 | Rapid acceptance.
? Penetration pricing means | a high initial price | a low initial price to gain share | no discount | cost-plus only | 1 | Low price to win the market.
! Explain the stages of the product life cycle. | Introduction: low sales and high costs; Growth: rising sales and profits; Maturity: peak sales and competition; Decline: falling sales
~ What is brand equity? | The value a brand adds to a product.
# Unit 4 · Place and promotion | Two more Ps
- Distribution: Channels; Intermediaries; Logistics
- Promotion mix: Advertising; Sales promotion; Personal selling and PR
- Digital marketing: Social media; Search marketing; Email
? A zero-level channel is | manufacturer to retailer | manufacturer to consumer directly | via wholesaler | via agent | 1 | Direct marketing.
? Free samples are a form of | advertising | sales promotion | personal selling | PR | 1 | Short-term incentive.
~ What is SEO? | Improving a website's rank in search results.
# Unit 5 · Contemporary marketing | New trends
- Services marketing: Features of services; Extended 7 Ps; Service quality
- Rural and green marketing: Rural markets; Green marketing; CSR
- Consumer protection: Rights; Unfair trade practices; Ethics
? The extended marketing mix adds | people, process and physical evidence | price only | profit | packaging only | 0 | For services.
? Intangibility is a feature of | goods | services | land | machinery | 1 | Services cannot be touched.
! State the features of services. | Intangibility; Inseparability of production and consumption; Variability; Perishability
~ What is green marketing? | Marketing environmentally friendly products.

@ bc-hrm
# Unit 1 · Introduction to HRM | People management
- Nature of HRM: Meaning; Functions; HRM versus personnel management
- Role of the HR manager: Roles; Qualities; Challenges
- Strategic HRM: Meaning; HR policies; HR in a changing environment
? HRM treats employees as | costs only | valuable resources | machines | temporary | 1 | People as assets.
? Strategic HRM links HR to | sales | business strategy | taxes | production only | 1 | HR supports strategy.
~ What is HRM? | Managing people to achieve organisational goals.
# Unit 2 · Acquisition | Planning and hiring
- HR planning: Process; Demand and supply forecasting; Job analysis
- Recruitment: Sources; Internal and external; E-recruitment
- Selection: Process; Tests; Interviews
? Job description describes | the person | the duties of a job | salary only | promotion | 1 | Job specification describes the person.
? Promotion from within is | external recruitment | internal recruitment | selection test | induction | 1 | Internal source.
! Distinguish recruitment from selection. | Recruitment attracts applicants, selection chooses among them; Recruitment is positive, selection is negative as it rejects; Recruitment comes first; Selection uses tests and interviews
~ What is job analysis? | Studying a job's duties and requirements.
# Unit 3 · Development | Training and careers
- Training: Need; Methods; Evaluation
- Development: Management development; Career planning; Succession planning
- Induction: Meaning; Programme; Benefits
? On-the-job training includes | lectures | job rotation | case studies | role play off site | 1 | Learning while working.
? Kirkpatrick's model evaluates | pay | training | selection | appraisal | 1 | Reaction, learning, behaviour and results.
~ What is induction? | Introducing a new employee to the organisation.
# Unit 4 · Appraisal and compensation | Rewarding performance
- Performance appraisal: Methods; 360-degree feedback; Errors
- Compensation: Wage and salary administration; Incentives; Fringe benefits
- Job evaluation: Methods; Ranking and grading; Point method
? 360-degree appraisal collects feedback from | the boss only | all around the employee | customers only | HR only | 1 | Seniors, peers, juniors and others.
? The halo effect is | an appraisal error | an incentive | a test | a training method | 0 | Rating everything by one trait.
~ What are fringe benefits? | Benefits besides wages, such as insurance.
# Unit 5 · Employee relations | Working relations
- Industrial relations: Trade unions; Collective bargaining; Disputes
- Employee welfare: Welfare measures; Safety; Social security
- Grievance and discipline: Grievance procedure; Discipline; Labour codes
? Collective bargaining is negotiation between | managers and shareholders | employers and unions | government and courts | customers and firms | 1 | Over pay and conditions.
? India's labour laws were consolidated into | 2 codes | 4 labour codes | 10 codes | 1 code | 1 | Wages, industrial relations, social security and OSH codes.
! Explain the grievance handling procedure. | Employee raises the grievance with the supervisor; Escalation to department head; Grievance committee; Final appeal to management or arbitration
~ What is a trade union? | An association of workers protecting their interests.
`);
