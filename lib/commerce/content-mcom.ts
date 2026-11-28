import { parseCourse } from "./parse";

/*
 * M.Com: the core subjects most Indian universities teach under the UGC framework, unit by unit (five units each),
 * with questions and answers written by us. Format: ./parse.ts. Read on the server only (lib/server/exam-lab.ts).
 */
export default parseCourse(`
@ mc-meco
# Unit 1 · Nature of managerial economics | Economics for decisions
- Scope: Meaning and nature; Relationship with other subjects; Role of the managerial economist
- Fundamental concepts: Opportunity cost; Incremental reasoning; Time perspective and discounting
- Objectives of the firm: Profit maximisation; Sales maximisation; Managerial and behavioural theories
? Baumol's model assumes firms maximise | profit | sales revenue subject to a profit constraint | utility of workers | market share only | 1 | Sales maximisation model.
? Incremental reasoning compares | total cost and total revenue | changes in cost and revenue from a decision | sunk costs | past profits | 1 | Decisions depend on incremental effects.
~ What is a sunk cost? | A cost already incurred that cannot be recovered.
# Unit 2 · Demand analysis and forecasting | Predicting demand
- Demand analysis: Demand function; Elasticities; Uses in pricing
- Demand forecasting: Survey methods; Statistical methods; Forecasting new products
- Consumer behaviour: Revealed preference; Indifference analysis; Network effects
? The Delphi method is a | statistical method | survey of experts in rounds | trend projection | regression | 1 | Experts refine forecasts anonymously.
? Trend projection uses | expert opinion | time series data | test marketing | barometric indicators | 1 | It extends past trends.
! Explain the methods of demand forecasting. | Survey methods: buyers' intentions, expert opinion, Delphi; Statistical methods: trend projection, regression, barometric indicators; Test marketing for new products; Choice depends on data, cost and horizon
~ What is a demand function? | A relationship between demand and its determinants.
# Unit 3 · Production and cost analysis | Producing efficiently
- Production function: Cobb-Douglas function; Isoquants and isocosts; Optimal input combination
- Cost analysis: Short and long run costs; Economies of scope; Learning curve
- Break-even analysis: Linear BEP; Uses; Limitations
? An isoquant shows | combinations of inputs giving the same output | equal costs | equal prices | demand | 0 | Equal product curve.
? In the Cobb-Douglas function, if α + β > 1 there are | constant returns | increasing returns to scale | decreasing returns | no returns | 1 | Sum of exponents above one.
~ What is an isocost line? | Input combinations with the same total cost.
# Unit 4 · Market structure and pricing | Prices in practice
- Market structures: Perfect competition and monopoly; Monopolistic competition; Oligopoly models
- Pricing practices: Cost-plus pricing; Transfer pricing; Peak load pricing
- Game theory: Prisoner's dilemma; Nash equilibrium; Strategic moves
? A Nash equilibrium is where | all players cooperate | no player gains by changing strategy alone | prices are zero | one firm wins | 1 | Each strategy is a best response.
? Peak load pricing charges higher prices | when demand is low | at times of high demand | to all buyers equally | only to exporters | 1 | Used in electricity and transport.
! Explain the prisoner's dilemma in oligopoly. | Each firm gains by cheating on a collusive agreement; Both cheating leaves both worse off; Explains instability of cartels; Repeated games can sustain cooperation
~ What is cost-plus pricing? | Price equal to cost plus a markup.
# Unit 5 · Macro environment and risk | Business in the economy
- Macroeconomic environment: National income; Inflation; Business cycles
- Policy: Monetary policy; Fiscal policy; Exchange rate policy
- Risk and uncertainty: Decision under risk; Expected value; Sensitivity
? Expected value is | the most likely outcome | the probability-weighted average of outcomes | the best outcome | the worst outcome | 1 | Sum of value × probability.
? Stagflation combines | growth and low inflation | high inflation and stagnant output | deflation and growth | full employment | 1 | Inflation with stagnation.
~ What is risk in economics? | When outcomes are uncertain but probabilities are known.

@ mc-ob
# Unit 1 · Introduction to OB | Studying behaviour at work
- Nature of OB: Meaning; Disciplines contributing to OB; OB models
- Individual differences: Personality; Big Five model; MBTI
- Perception and attitudes: Perception process; Attribution; Job satisfaction
? The Big Five traits include | intelligence | conscientiousness | height | income | 1 | Openness, conscientiousness, extraversion, agreeableness, neuroticism.
? Attribution theory explains | motivation | how we judge the causes of behaviour | leadership | pay | 1 | Internal or external causes.
~ What is perception? | How people organise and interpret sensory information.
# Unit 2 · Learning and motivation | Why people act
- Learning: Classical conditioning; Operant conditioning; Social learning
- Motivation content theories: Maslow; Herzberg; McClelland
- Process theories: Vroom's expectancy theory; Equity theory; Goal setting
? Vroom's theory says motivation = | needs × rewards | expectancy × instrumentality × valence | effort − pay | equity | 1 | Expectancy theory.
? McClelland's needs are achievement, affiliation and | safety | power | esteem | growth | 1 | Need for power.
! Explain Adams' equity theory. | People compare their output-input ratio with others; Perceived inequity causes tension; They act to restore equity by changing effort or perception; Fairness drives motivation
~ What is positive reinforcement? | Rewarding behaviour to increase it.
# Unit 3 · Groups and teams | Working together
- Group dynamics: Types of groups; Tuckman's stages; Group cohesiveness
- Teams: Types of teams; Effective teams; Groupthink
- Communication and decisions: Communication networks; Group decision making; Techniques
? Tuckman's stages are forming, storming, norming, performing and | reforming | adjourning | conforming | informing | 1 | Adjourning was added in 1977.
? Groupthink leads to | creative decisions | poor decisions from pressure to agree | conflict | fast learning | 1 | Desire for harmony overrides analysis.
~ What is the nominal group technique? | Structured idea generation and voting.
# Unit 4 · Leadership, power and conflict | Influence at work
- Leadership theories: Trait theory; Behavioural theories; Contingency theories
- Power and politics: Bases of power; Political behaviour; Influence tactics
- Conflict: Sources; Conflict process; Resolution styles
? French and Raven's bases of power include | referent power | market power | tax power | brand power | 0 | Legitimate, reward, coercive, expert and referent.
? Fiedler's model is a | trait theory | contingency theory | behavioural theory | motivation theory | 1 | Leadership depends on situation.
! Explain conflict handling styles. | Competing: assertive and uncooperative; Collaborating: assertive and cooperative; Avoiding; Accommodating; Compromising
~ What is transformational leadership? | Leadership that inspires followers to exceed expectations.
# Unit 5 · Organisation culture and change | Changing organisations
- Culture: Meaning; Creating and sustaining culture; Types
- Change: Forces; Lewin's model; Resistance to change
- Stress and well-being: Causes of stress; Effects; Managing stress
? Lewin's change model is unfreezing, changing and | refreezing | reforming | reviewing | relaxing | 0 | Three steps.
? A cause of resistance to change is | security | fear of the unknown | promotion | training | 1 | Uncertainty causes resistance.
~ What is organisational culture? | Shared values and beliefs in an organisation.

@ mc-qt
# Unit 1 · Probability | Foundations of uncertainty
- Probability theory: Approaches; Addition and multiplication rules; Conditional probability
- Bayes' theorem: Statement; Applications; Revision of probabilities
- Random variables: Expected value; Variance; Mathematical expectation
? If A and B are independent, P(A and B) is | P(A) + P(B) | P(A) × P(B) | P(A) − P(B) | 0 | 1 | The multiplication rule.
? Bayes' theorem is used to | revise probabilities with new information | add probabilities | find means | compute indices | 0 | Posterior from prior.
~ What is a random variable? | A variable whose value depends on chance.
# Unit 2 · Probability distributions | Standard models
- Binomial distribution: Conditions; Mean and variance; Applications
- Poisson distribution: Conditions; Mean equals variance; Applications
- Normal distribution: Properties; Standard normal; Area under the curve
? The mean of a binomial distribution is | np | npq | √npq | n/p | 0 | Mean np, variance npq.
? About what share of a normal distribution lies within ±1 σ? | 50% | 68% | 95% | 99.7% | 1 | 68–95–99.7 rule.
! State the properties of a normal distribution. | Bell shaped and symmetric; Mean, median and mode are equal; Total area is one; Asymptotic to the x-axis
~ In which distribution are mean and variance equal? | Poisson.
# Unit 3 · Sampling and estimation | Learning from samples
- Sampling: Probability and non-probability sampling; Sampling distribution; Central limit theorem
- Estimation: Point and interval estimates; Standard error; Confidence intervals
- Sample size: Determining sample size; Errors; Bias
? The central limit theorem says sample means are approximately | uniform | normal for large samples | skewed | binomial | 1 | Regardless of population shape.
? Standard error is the | standard deviation of a sampling distribution | mean | variance of the population | sample size | 0 | SE of the mean is σ/√n.
~ What is a confidence interval? | A range likely to contain the population parameter.
# Unit 4 · Hypothesis testing | Testing claims
- Testing concepts: Null and alternative hypotheses; Type I and II errors; Level of significance
- Large and small sample tests: Z test; t test; F test
- Non-parametric tests: Chi-square test; Sign test; Rank tests
? A Type I error is | accepting a false null | rejecting a true null | accepting a true null | no error | 1 | False rejection.
? The chi-square test is used for | means of small samples | goodness of fit and independence | variance ratio | regression | 1 | Categorical data tests.
! Explain the steps in hypothesis testing. | State null and alternative hypotheses; Choose the level of significance; Select the test statistic; Compute it from the sample; Compare with the critical value and decide
~ What is the level of significance? | The probability of a Type I error.
# Unit 5 · ANOVA and regression | Many groups and many variables
- ANOVA: One-way ANOVA; Two-way ANOVA; Assumptions
- Multiple regression: Model; Coefficient of determination; Multicollinearity
- Time series and forecasting: Components; Moving averages; Exponential smoothing
? ANOVA compares | two variances | means of three or more groups | proportions | medians | 1 | Analysis of variance.
? R² measures | slope | the proportion of variation explained | error | sample size | 1 | Coefficient of determination.
~ What is multicollinearity? | High correlation among independent variables.

@ mc-cfr
# Unit 1 · Reporting framework | Corporate reporting in India
- Regulatory framework: Companies Act requirements; Ind AS roadmap; SEBI requirements
- Conceptual framework: Objectives; Qualitative characteristics; Elements
- Presentation: Ind AS 1; Schedule III Division II; Notes
? Ind AS applies to listed companies and | all private companies | unlisted companies above a net worth threshold | partnerships | sole traders | 1 | Phased by net worth.
? Faithful representation requires information to be | complete, neutral and free from error | short | profitable | audited only | 0 | Fundamental characteristic.
~ What is Schedule III Division II? | The format for companies following Ind AS.
# Unit 2 · Key standards | Measuring items
- Revenue and leases: Ind AS 115; Ind AS 116; Disclosures
- Financial instruments: Classification; Measurement; Impairment
- Income taxes and employee benefits: Deferred tax; Defined benefit plans; Disclosures
? Deferred tax arises from | permanent differences | temporary differences | dividends | cash | 1 | Ind AS 12 balance sheet approach.
? A defined benefit plan promises | contributions | a specified benefit | no benefit | shares | 1 | The employer bears the risk.
! Explain deferred tax. | Arises from temporary differences between book and tax bases; Deferred tax liability for taxable differences; Deferred tax asset for deductible differences, if recovery is probable; Measured at enacted tax rates
~ What is a right-of-use asset? | A lessee's right to use a leased asset.
# Unit 3 · Group reporting | Consolidated statements
- Business combinations: Acquisition method; Goodwill; Non-controlling interest
- Consolidation procedure: Eliminations; Changes in ownership; Foreign subsidiaries
- Associates and joint ventures: Equity method; Joint operations; Disclosures
? Goodwill under Ind AS 103 is | amortised over 10 years | tested for impairment, not amortised | expensed at once | never recognised | 1 | Annual impairment testing.
? Joint ventures are accounted for using the | proportionate method | equity method | cost method | fair value only | 1 | Ind AS 28.
~ What is non-controlling interest? | Equity in a subsidiary not held by the parent.
# Unit 4 · Disclosures and analysis | Telling the full story
- Segment reporting: Ind AS 108; Operating segments; Disclosures
- Related parties and EPS: Ind AS 24; Ind AS 33; Diluted EPS
- Interim reporting: Ind AS 34; Quarterly results; Limited review
? Diluted EPS considers | only issued shares | potential equity shares | dividends | bonus only | 1 | Convertibles and options.
? Ind AS 34 deals with | segments | interim financial reporting | leases | EPS | 1 | Interim reports.
~ What is a related party? | A person or entity closely connected with the reporting entity.
# Unit 5 · Emerging reporting | Beyond financial statements
- Integrated reporting: Six capitals; Framework; Benefits
- Sustainability reporting: BRSR; GRI standards; ESG metrics
- Other areas: Human resource accounting; Value added statement; Inflation accounting
? Integrated reporting uses how many capitals? | 4 | 5 | 6 | 7 | 2 | Financial, manufactured, intellectual, human, social and relationship, natural.
? GRI standards are for | tax | sustainability reporting | audit | valuation | 1 | Global Reporting Initiative.
! Explain the value added statement. | Shows wealth created by the company; Value added equals sales minus bought-in goods and services; Shows distribution to employees, government, lenders and shareholders; Supplements the profit statement
~ What is BRSR? | Business Responsibility and Sustainability Report.

@ mc-rm
# Unit 1 · Research basics | What research is
- Nature of research: Meaning and objectives; Types of research; Research process
- Research problem: Identifying a problem; Literature review; Research gaps
- Hypotheses: Types; Characteristics; Formulation
? Research that tests a theory with numbers is | qualitative | quantitative | descriptive only | exploratory only | 1 | Quantitative research measures.
? A null hypothesis states | a difference exists | no difference or relationship | the conclusion | the sample size | 1 | H₀ assumes no effect.
~ What is exploratory research? | Research to understand a problem not clearly defined.
# Unit 2 · Research design | Planning the study
- Designs: Exploratory; Descriptive; Experimental
- Validity and reliability: Internal and external validity; Reliability; Threats
- Variables: Independent and dependent; Moderating and mediating; Control variables
? Reliability means | measuring the right thing | consistency of results | sample size | bias | 1 | Repeated measures agree.
? The variable manipulated in an experiment is | dependent | independent | control | moderating | 1 | Independent variable.
! Distinguish validity from reliability. | Validity: measuring what is intended; Reliability: consistency of measurement; A reliable measure may not be valid; A valid measure must be reliable
~ What is a mediating variable? | A variable that explains how one variable affects another.
# Unit 3 · Sampling and data collection | Gathering data
- Sampling: Random, stratified and cluster sampling; Convenience and quota sampling; Sample size
- Data collection: Questionnaires; Interviews; Observation
- Measurement and scaling: Nominal, ordinal, interval and ratio scales; Likert scale; Semantic differential
? A Likert scale measures | income | attitudes on agree-disagree points | height | sales | 1 | Usually 5 or 7 points.
? Stratified sampling divides the population into | random clusters | homogeneous subgroups | one group | volunteers | 1 | Then samples each stratum.
~ What is a ratio scale? | A scale with a true zero.
# Unit 4 · Data analysis | Making sense of data
- Data processing: Editing; Coding; Tabulation
- Statistical analysis: Descriptive statistics; Parametric tests; Non-parametric tests
- Multivariate techniques: Factor analysis; Cluster analysis; Regression
? Factor analysis is used to | test means | reduce many variables to few factors | forecast sales | code data | 1 | Data reduction.
? Cronbach's alpha checks | validity | internal consistency reliability | normality | sample size | 1 | Reliability of scales.
! Explain the steps in data processing. | Editing to remove errors; Coding responses into categories; Classification and tabulation; Analysis and interpretation
~ What software is used for statistical analysis? | Tools such as SPSS, R or Excel.
# Unit 5 · Report writing and ethics | Presenting research
- Report writing: Structure of a report; Writing style; Presenting results
- Referencing: Citation styles; Bibliography; Plagiarism
- Research ethics: Informed consent; Confidentiality; Integrity
? APA and MLA are | sampling methods | citation styles | tests | journals | 1 | Referencing formats.
? Informed consent means participants | are paid | agree knowing the purpose and risks | are anonymous only | are students | 1 | Voluntary, informed agreement.
~ What is plagiarism? | Presenting others' work as your own.

@ mc-acma
# Unit 1 · Modern costing | New cost systems
- Activity based costing: Cost drivers; Steps; Benefits and limits
- Target costing: Meaning; Process; Value engineering
- Life cycle costing: Stages; Uses; Kaizen costing
? Target cost equals | cost plus profit | target price minus target profit | actual cost | budget | 1 | Price-led costing.
? Kaizen costing focuses on | one-time cuts | continuous small improvements | raising prices | new products only | 1 | Continuous improvement during production.
~ What is a cost driver? | A factor that causes cost to change.
# Unit 2 · Decision making | Relevant costs
- Relevant costing: Relevant and irrelevant costs; Opportunity cost; Differential cost
- Decisions: Make or buy; Accept or reject orders; Shutdown and product mix
- Pricing decisions: Cost-based pricing; Market-based pricing; Pricing special orders
? A sunk cost is | relevant | irrelevant | variable | opportunity | 1 | It does not change with the decision.
? A special order is accepted if price is above | total cost | relevant incremental cost | fixed cost | average price | 1 | It must cover incremental cost.
! Explain relevant costs. | Future costs that differ between alternatives; Include opportunity costs; Exclude sunk and committed costs; Used for short-term decisions
~ What is differential cost? | The difference in cost between two alternatives.
# Unit 3 · Performance measurement | Measuring divisions
- Responsibility accounting: Cost, profit and investment centres; Controllability; Reports
- Divisional measures: ROI; Residual income; EVA
- Balanced scorecard: Perspectives; KPIs; Implementation
? Residual income is | profit minus an imputed charge on investment | ROI × 100 | sales minus costs | EVA plus tax | 0 | RI = profit − (investment × required rate).
? A weakness of ROI is that it can | encourage rejecting good projects | measure everything | include risk | use cash | 0 | Managers may reject projects below current ROI.
~ What is an investment centre? | A unit responsible for costs, revenues and investment.
# Unit 4 · Transfer pricing | Pricing between divisions
- Transfer pricing: Objectives; Market-based prices; Cost-based prices
- Negotiated and dual pricing: Negotiation; Dual pricing; Goal congruence
- International transfer pricing: Tax issues; Arm's length; Documentation
? The ideal transfer price promotes | divisional conflict | goal congruence | tax evasion | losses | 1 | Divisions act in the company's interest.
? A market-based transfer price is best when | no market exists | an intermediate market exists | costs are unknown | division is new | 1 | A competitive market gives a fair price.
! Explain the methods of transfer pricing. | Market price method; Cost-based methods: full cost, variable cost, cost plus; Negotiated price; Dual pricing
~ What is goal congruence? | Divisional goals aligned with company goals.
# Unit 5 · Strategic cost management | Cost and strategy
- Value chain analysis: Primary and support activities; Cost advantage; Linkages
- Quality costs: Prevention and appraisal costs; Failure costs; Cost of quality
- Lean and JIT: Just-in-time; Backflush costing; Throughput accounting
? Cost of quality includes prevention, appraisal and | marketing costs | failure costs | tax costs | interest costs | 1 | Internal and external failure.
? JIT aims to | hold large stocks | minimise inventory | increase batch sizes | delay delivery | 1 | Produce only what is needed.
~ What is throughput? | Sales minus direct material cost.

@ mc-fmp
# Unit 1 · Valuation | Value of securities and firms
- Valuation concepts: Book, market and intrinsic value; Bond valuation; Equity valuation
- Dividend discount models: Zero growth; Constant growth; Multi-stage growth
- Free cash flow valuation: FCFF; FCFE; Terminal value
? Under the Gordon model, P0 = | D1 / (k − g) | D0 × k | E / k | (k − g) / D1 | 0 | Constant growth model.
? FCFE is cash available to | all investors | equity shareholders | lenders only | government | 1 | After debt payments.
~ What is intrinsic value? | The value based on expected cash flows.
# Unit 2 · Capital budgeting under risk | Advanced investment decisions
- Risk techniques: Risk-adjusted discount rate; Certainty equivalent; Probability distributions
- Simulation and decision trees: Monte Carlo simulation; Decision trees; Real options
- Capital rationing: Single and multi-period; Profitability index ranking; Divisible projects
? Capital rationing ranks divisible projects by | payback | profitability index | IRR only | cost | 1 | PI ranking maximises NPV under a budget limit.
? A real option gives the right to | buy shares | expand, delay or abandon a project | pay dividends | issue debt | 1 | Managerial flexibility.
! Explain the certainty equivalent approach. | Risky cash flows are converted to certain equivalents; Multiply each by a coefficient between 0 and 1; Discount at the risk-free rate; Accept if NPV is positive
~ What is Monte Carlo simulation? | Modelling outcomes using random sampling of inputs.
# Unit 3 · Capital structure theories | Optimal financing
- Theories: NI and NOI; Modigliani-Miller with taxes; Trade-off theory
- Pecking order: Asymmetric information; Order of financing; Implications
- Designing capital structure: Factors; EBIT-EPS; Target capital structure
? Pecking order theory says firms prefer first | new equity | internal funds | debt | preference shares | 1 | Internal funds, then debt, then equity.
? With corporate taxes, MM say firm value | falls with debt | rises with debt by the tax shield | is unaffected | depends on dividends | 1 | V_L = V_U + tD.
~ What is the trade-off theory? | Balancing the tax benefit of debt against distress costs.
# Unit 4 · Dividend policy | Distributions
- Theories: Relevance theories; Irrelevance theory; Bird-in-hand
- Policy: Determinants; Stability; Lintner's model
- Alternatives: Buyback; Bonus; Stock splits
? Lintner's model shows firms | change dividends freely | smooth dividends toward a target payout | pay no dividends | pay all earnings | 1 | Partial adjustment.
? The bird-in-hand argument favours | retention | current dividends | buyback | debt | 1 | Investors prefer certain dividends.
! Explain the determinants of dividend policy. | Earnings and stability; Liquidity and cash needs; Growth opportunities; Shareholder preferences and taxes; Legal and loan restrictions
~ What is the clientele effect? | Investors choosing firms whose dividend policy suits them.
# Unit 5 · Working capital and restructuring | Short term and corporate change
- Working capital policy: Aggressive and conservative; Financing mix; Cash management models
- Mergers and acquisitions: Motives; Valuation; Financing
- Corporate restructuring: Demerger; Buyout; Financial distress
? An aggressive working capital policy uses more | long term finance | short term finance | equity | grants | 1 | Higher risk, lower cost.
? A demerger | combines firms | splits a company into separate entities | buys back shares | issues bonuses | 1 | Business transferred to a resulting company.
~ What is a leveraged buyout? | Acquisition financed mainly by debt.

@ mc-ctp
# Unit 1 · Tax planning concepts | Planning within the law
- Concepts: Tax planning, avoidance and evasion; Tax management; Objectives
- Judicial view: McDowell case; Azadi Bachao case; Vodafone case
- Anti-avoidance: GAAR; SAAR; Substance over form
? Which case held colourable devices cannot be part of tax planning? | McDowell & Co. | Vodafone | Salomon | Carlill | 0 | McDowell & Co. v CTO (1985).
? Tax evasion is | legal planning | illegal suppression of income | permitted avoidance | a deduction | 1 | It breaks the law.
~ What is tax management? | Complying with tax law: returns, records and payments.
# Unit 2 · Company taxation | How companies are taxed
- Tax rates: Domestic and foreign companies; Concessional regimes under 115BAA and 115BAB; Surcharge and cess
- MAT and AMT: Book profit; MAT credit; Applicability
- Dividends and buyback: Taxation of dividends; Buyback tax; Deemed dividends
? A company opting for section 115BAA pays base tax of | 15% | 22% | 25% | 30% | 1 | 22% plus surcharge and cess, without most exemptions.
? Companies opting for 115BAA are | subject to MAT | not subject to MAT | taxed at 40% | exempt | 1 | MAT does not apply.
! Explain the minimum alternate tax. | Applies when normal tax is lower than a percentage of book profit; Book profit is adjusted net profit; MAT paid can be carried forward as credit; Companies under the new regimes are outside it
~ What is deemed dividend? | Certain loans and advances treated as dividend.
# Unit 3 · Planning in business decisions | Choices with tax effects
- Financial decisions: Capital structure; Lease or buy; Make or buy
- Location and form: Setting up a new unit; Form of business; Special economic zones
- Managerial decisions: Repair or replace; Shutdown; Employee remuneration
? Interest on debt is | not deductible | deductible, creating a tax shield | taxed twice | ignored | 1 | Debt is tax efficient.
? In lease or buy, a lessee claims | depreciation | lease rentals as expense | both | neither | 1 | The lessor claims depreciation.
~ What is a tax shield? | Tax saved through deductible expenses.
# Unit 4 · Restructuring and tax | Mergers and reorganisations
- Amalgamation: Tax-neutral conditions; Carry forward of losses; Section 72A
- Demerger: Conditions; Tax neutrality; Cost of acquisition
- Slump sale and conversion: Slump sale; Conversion of firms; LLP conversion
? Section 72A allows | carry forward of losses in amalgamation | dividend tax | GST credit | stamp duty relief | 0 | Subject to conditions.
? A slump sale transfers | single assets | an undertaking for a lump sum | shares only | land only | 1 | Without values for individual assets.
! State the conditions for tax-neutral amalgamation. | All property and liabilities pass to the amalgamated company; Shareholders holding at least three fourths in value become shareholders; Consideration is mainly in shares; Losses can carry forward under section 72A conditions
~ What is a demerger? | Transfer of an undertaking to a resulting company.
# Unit 5 · International and GST planning | Cross-border and indirect tax planning
- International tax planning: DTAA benefits; Transfer pricing; Permanent establishment
- GST planning: ITC optimisation; Place of supply; Composition choice
- Compliance: Advance rulings; Dispute resolution; Documentation
? DTAA benefits require a | PAN only | tax residency certificate | GST number | trade licence | 1 | A TRC is needed.
? Advance rulings give | certainty before a transaction | a refund | an audit | a penalty | 0 | Clarity on tax treatment.
~ What is transfer pricing? | Pricing transactions between related parties.

@ mc-sapm
# Unit 1 · Investment basics | Investing concepts
- Investment: Meaning; Investment versus speculation; Investment process
- Return and risk: Holding period return; Systematic and unsystematic risk; Standard deviation
- Investment avenues: Equity and debt; Mutual funds; Derivatives and real assets
? Unsystematic risk can be reduced by | leverage | diversification | holding one stock | timing | 1 | Firm-specific risk diversifies away.
? Systematic risk is measured by | standard deviation | beta | P/E | dividend yield | 1 | Beta measures market risk.
~ What is speculation? | Taking high risk for quick, large gains.
# Unit 2 · Fundamental analysis | Valuing businesses
- Economy analysis: GDP and inflation; Interest rates; Policy
- Industry analysis: Life cycle; Porter's forces; Industry ratios
- Company analysis: Financial statements; Valuation ratios; Intrinsic value
? EIC framework stands for | Equity, Interest, Capital | Economy, Industry, Company | Earnings, Income, Cash | Exchange, Index, Currency | 1 | Top-down analysis.
? A high P/E ratio often signals | low growth expectations | high growth expectations | losses | low price | 1 | Investors pay more for growth.
! Explain the EIC framework. | Economy analysis: macro conditions; Industry analysis: prospects and competition; Company analysis: financials and management; Leads to intrinsic value and decision
~ What is intrinsic value? | Value based on fundamentals.
# Unit 3 · Technical analysis and EMH | Charts and efficiency
- Technical analysis: Dow theory; Charts and patterns; Indicators like moving averages and RSI
- Efficient market hypothesis: Weak, semi-strong and strong forms; Tests; Implications
- Behavioural finance: Biases; Anomalies; Investor psychology
? Weak-form efficiency means prices reflect | all information | past price information | insider information | nothing | 1 | Technical analysis cannot beat it.
? RSI is a | fundamental ratio | momentum indicator | bond measure | tax | 1 | Relative strength index.
~ What is a head and shoulders pattern? | A reversal chart pattern.
# Unit 4 · Portfolio theory | Building portfolios
- Markowitz model: Portfolio return and risk; Efficient frontier; Diversification
- Single index model: Sharpe's model; Beta; Advantages
- CAPM and APT: Security market line; Capital market line; Arbitrage pricing theory
? The efficient frontier shows portfolios with | the lowest return | the highest return for each risk level | no risk | equal weights | 1 | Optimal risk-return combinations.
? The security market line relates expected return to | standard deviation | beta | price | volume | 1 | SML plots return against beta.
! Distinguish CML from SML. | CML uses total risk (standard deviation), SML uses beta; CML applies to efficient portfolios, SML to all securities; Both start at the risk-free rate; SML is the CAPM line
~ What does diversification do? | It reduces unsystematic risk.
# Unit 5 · Portfolio evaluation | Judging performance
- Performance measures: Sharpe ratio; Treynor ratio; Jensen's alpha
- Portfolio revision: Need; Formula plans; Constraints
- Mutual fund evaluation: NAV and returns; Expense ratio; Ratings
? The Sharpe ratio divides excess return by | beta | standard deviation | alpha | NAV | 1 | Reward per unit of total risk.
? Jensen's alpha measures | total risk | return above CAPM's expected return | expense ratio | turnover | 1 | Abnormal return.
~ What is the Treynor ratio? | Excess return per unit of beta.

@ mc-fmi
# Unit 1 · Financial system | Structure of finance
- Financial system: Functions; Components; Financial intermediation
- Indian financial system: Evolution; Reforms; Regulators
- Financial markets: Classification; Primary and secondary markets; Money and capital markets
? A financial intermediary | produces goods | channels funds from savers to borrowers | sets tax | regulates stocks | 1 | Banks, mutual funds and insurers.
? The primary market deals with | existing securities | new issues | foreign exchange only | commodities | 1 | Securities issued for the first time.
~ Who regulates the securities market in India? | SEBI.
# Unit 2 · Money market | Short-term funds
- Money market: Features; Instruments; Participants
- Instruments: Treasury bills; Commercial paper; Certificates of deposit
- Call money and repo: Call money market; Repo and reverse repo; RBI's role
? Treasury bills are issued by | companies | the Government of India through RBI | banks | SEBI | 1 | Short-term government securities.
? A certificate of deposit is issued by | the government | banks and financial institutions | individuals | SEBI | 1 | A negotiable time deposit.
! Explain the instruments of the money market. | Treasury bills; Commercial paper; Certificates of deposit; Call and notice money; Repos
~ What is call money? | Overnight lending between banks.
# Unit 3 · Capital market | Long-term funds
- Primary market: IPO process; Book building; Green shoe option
- Secondary market: Stock exchanges; Trading and settlement; Indices
- Debt market: Government securities; Corporate bonds; Credit rating
? Book building is a method of | settling trades | price discovery in an IPO | rating bonds | paying dividends | 1 | Price fixed from bids.
? India's stock market settlement cycle is | T+0 optional and T+1 | T+5 | T+3 | weekly | 0 | T+1 since 2023 with an optional T+0.
~ What is a green shoe option? | An over-allotment option to stabilise IPO prices.
# Unit 4 · Financial institutions | Banks and beyond
- Banks: Commercial banks; Cooperative banks; Regional rural banks
- NBFCs: Types; Regulation; Role
- Development financial institutions: NABARD; SIDBI; EXIM Bank and NaBFID
? NABARD finances | agriculture and rural development | exports | small industries only | housing | 0 | Apex rural development bank.
? NBFCs are regulated by | SEBI only | RBI | IRDAI | NABARD | 1 | RBI regulates most NBFCs.
~ What is SIDBI? | The development bank for micro, small and medium enterprises.
# Unit 5 · Mutual funds, insurance and regulators | Investing and protection
- Mutual funds: Structure; Types of schemes; SIP
- Insurance and pension: LIC and private insurers; IRDAI; NPS and PFRDA
- Regulation: SEBI; RBI; Financial Stability and Development Council
? NPS is regulated by | SEBI | PFRDA | IRDAI | RBI | 1 | Pension Fund Regulatory and Development Authority.
? A SIP invests | a lump sum | fixed amounts at regular intervals | only in debt | only once | 1 | Systematic investment plan.
! Explain the structure of a mutual fund in India. | Sponsor sets up the fund; Trustees protect investors; Asset management company manages money; Custodian holds securities; SEBI regulates
~ What is an AMC? | Asset management company.

@ mc-ib
# Unit 1 · International business | Going global
- Nature: Meaning; Modes of entry; Drivers of globalisation
- Environment: Political; Economic; Cultural
- Multinational corporations: Features; Benefits; Criticism
? Licensing is a mode of | domestic trade | foreign market entry | taxation | financing | 1 | Rights granted for a fee.
? Hofstede's work concerns | culture | taxes | trade blocs | currency | 0 | Cultural dimensions.
~ What is an MNC? | A company operating in many countries.
# Unit 2 · Trade theories | Why nations trade
- Classical theories: Absolute advantage; Comparative advantage; Heckscher-Ohlin
- Modern theories: Product life cycle theory; New trade theory; Porter's diamond
- Trade policy: Tariffs; Quotas; Non-tariff barriers
? Comparative advantage was given by | Adam Smith | David Ricardo | Porter | Keynes | 1 | Ricardo, 1817.
? A quota limits | price | quantity of imports | quality | currency | 1 | A quantitative restriction.
! Explain Porter's diamond model. | Factor conditions; Demand conditions; Related and supporting industries; Firm strategy, structure and rivalry; Government and chance
~ What is a tariff? | A tax on imports.
# Unit 3 · International institutions | Rules of trade
- WTO: Functions; Principles; Agreements
- IMF and World Bank: Roles; Lending; Special drawing rights
- Regional trade blocs: EU; ASEAN; SAARC and trade agreements
? The WTO was set up in | 1947 | 1995 | 2001 | 1985 | 1 | It replaced GATT on 1 January 1995.
? The most-favoured-nation principle means | special treatment for one nation | equal treatment for all WTO members | no trade | free aid | 1 | Non-discrimination.
~ What is an SDR? | Special drawing rights, an IMF reserve asset.
# Unit 4 · Foreign exchange and BoP | Money across borders
- Balance of payments: Current and capital accounts; Disequilibrium; Correction
- Foreign exchange market: Spot and forward; Exchange rate systems; Determinants
- FDI and FPI: Forms; Policy in India; Impact
? A trade deficit means | exports exceed imports | imports exceed exports | balanced trade | no trade | 1 | Imports above exports.
? FDI involves | portfolio shares only | lasting interest and control | short-term deposits | aid | 1 | Direct investment with control.
! Distinguish FDI from FPI. | FDI gives lasting interest and control; FPI is passive investment in securities; FDI is long term, FPI is mobile; FDI brings technology and management
~ What is the current account? | Trade in goods and services, income and transfers.
# Unit 5 · Global strategy | Competing internationally
- Strategies: Global, multidomestic and transnational; Standardisation versus adaptation; Global supply chains
- Exports from India: Foreign Trade Policy; Export promotion; Export procedure
- Risk: Country risk; Currency risk; Political risk
? A transnational strategy combines | low cost and local responsiveness | high cost | no adaptation | only exports | 0 | Global efficiency with local response.
? Currency risk arises from | inflation | exchange rate changes | taxes | tariffs | 1 | Changes in exchange rates.
~ What is country risk? | Risk of doing business in a particular country.

@ mc-sm
# Unit 1 · Strategy concepts | What strategy is
- Strategic management: Meaning; Process; Levels of strategy
- Vision and mission: Vision; Mission; Objectives and goals
- Strategic intent: Stretch and leverage; Core competence; Business model
? Core competence was described by | Porter | Prahalad and Hamel | Drucker | Ansoff | 1 | The Core Competence of the Corporation (1990).
? Corporate level strategy decides | which businesses to be in | prices | ads | staff duties | 0 | Scope of the firm.
~ What is a mission statement? | A statement of the organisation's purpose.
# Unit 2 · Environmental analysis | Scanning the environment
- External analysis: PESTLE; Five forces; Industry life cycle
- Internal analysis: Resource-based view; Value chain; VRIO
- SWOT and TOWS: SWOT analysis; TOWS matrix; Uses
? VRIO tests whether a resource is valuable, rare, inimitable and | organised | outdated | open | oversold | 0 | Organised to capture value.
? The TOWS matrix produces | ratios | strategies from SWOT factors | budgets | forecasts | 1 | SO, ST, WO and WT strategies.
! Explain SWOT analysis. | Strengths: internal advantages; Weaknesses: internal limits; Opportunities: external chances; Threats: external risks
~ What is PESTLE? | Political, economic, social, technological, legal and environmental analysis.
# Unit 3 · Business strategy | Competing in a market
- Generic strategies: Cost leadership; Differentiation; Focus
- Competitive dynamics: First mover advantage; Competitive response; Blue ocean
- Strategy and the life cycle: Strategies by stage; Turnaround; Harvesting
? Being 'stuck in the middle' happens when a firm | follows one strategy | fails to pursue a clear generic strategy | is a leader | uses focus | 1 | Porter's warning.
? Blue ocean strategy aims to | fight rivals | make competition irrelevant | cut prices | copy leaders | 1 | Create new demand.
~ What is first mover advantage? | Benefits from entering a market first.
# Unit 4 · Corporate strategy | Choosing businesses
- Growth strategies: Ansoff matrix; Integration; Diversification
- Portfolio analysis: BCG matrix; GE-McKinsey matrix; Parenting
- Strategic alliances and M&A: Alliances; Joint ventures; Mergers
? Ansoff's market development means | new products in existing markets | existing products in new markets | new products in new markets | existing products in existing markets | 1 | Market development.
? Backward integration means acquiring | customers | suppliers | rivals | distributors | 1 | Moving up the supply chain.
! Explain the Ansoff matrix. | Market penetration: existing products in existing markets; Market development: existing products in new markets; Product development: new products for existing markets; Diversification: new products in new markets
~ What is related diversification? | Entering businesses linked to the current one.
# Unit 5 · Implementation and control | Making strategy work
- Implementation: Structure; Culture; Leadership
- Resource allocation and change: Budgets; Change management; Policies
- Evaluation and control: Strategic control; Balanced scorecard; Benchmarking
? McKinsey's 7S framework includes | strategy, structure and systems | price only | taxes | production | 0 | With shared values, style, staff and skills.
? Benchmarking means | comparing with the best practices | setting prices | auditing | hiring | 0 | Learning from leaders.
~ What is strategic control? | Monitoring strategy and its assumptions.
`);
