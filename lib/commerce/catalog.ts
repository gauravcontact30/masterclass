/*
 * CA, B.Com and M.Com in the Exam Labs (user request 2026-11-28): the subjects (CA papers) each lab offers, as cards.
 * Only names and choices live here, so the page can list them; the syllabus, questions and answers are in
 * ./content-*.ts and are read on the server only (lib/server/exam-lab.ts), which sends locked material only to members.
 *
 * CA papers follow ICAI's current scheme (Foundation 4 papers, Intermediate 6, Final 6). B.Com and M.Com subjects are
 * the core papers most Indian universities teach under the UGC framework; universities name and order them
 * differently, so each card says the semester it is usually taught in.
 */
export type CourseId = "ca" | "bcom" | "mcom";
export type CourseSubject = { course: CourseId; id: string; name: string; code: string; covers: string; category: string; level: string };

const s = (course: CourseId, id: string, code: string, name: string, level: string, category: string, covers: string): CourseSubject => ({ course, id, code, name, level, category, covers });

export const COURSE_SUBJECTS: CourseSubject[] = [
  // CA Foundation
  s("ca", "ca-f1", "F-P1", "Foundation P1 · Accounting", "CA Foundation", "ca_foundation", "Accounting process, BRS, depreciation, final accounts, partnership and company accounts"),
  s("ca", "ca-f2", "F-P2", "Foundation P2 · Business Laws", "CA Foundation", "ca_foundation", "Contract Act, Sale of Goods, Partnership and LLP Acts, Companies Act basics, Negotiable Instruments"),
  s("ca", "ca-f3", "F-P3", "Foundation P3 · Quantitative Aptitude", "CA Foundation", "ca_foundation", "Business mathematics, logical reasoning and statistics"),
  s("ca", "ca-f4", "F-P4", "Foundation P4 · Business Economics", "CA Foundation", "ca_foundation", "Demand, supply, production, cost, markets, national income and money"),
  // CA Intermediate
  s("ca", "ca-i1", "I-P1", "Intermediate P1 · Advanced Accounting", "CA Intermediate", "ca_inter", "Accounting Standards, company accounts, amalgamation, branch and buyback accounting"),
  s("ca", "ca-i2", "I-P2", "Intermediate P2 · Corporate and Other Laws", "CA Intermediate", "ca_inter", "Companies Act 2013, LLP Act, General Clauses Act, interpretation of statutes, FEMA"),
  s("ca", "ca-i3", "I-P3", "Intermediate P3 · Taxation", "CA Intermediate", "ca_inter", "Income tax: heads of income, deductions, assessment; GST: supply, ITC, registration, returns"),
  s("ca", "ca-i4", "I-P4", "Intermediate P4 · Cost and Management Accounting", "CA Intermediate", "ca_inter", "Material, labour, overheads, costing methods, marginal costing, standard costing, budgets"),
  s("ca", "ca-i5", "I-P5", "Intermediate P5 · Auditing and Ethics", "CA Intermediate", "ca_inter", "Standards on Auditing, audit planning, evidence, internal control, company audit, ethics"),
  s("ca", "ca-i6", "I-P6", "Intermediate P6 · FM and Strategic Management", "CA Intermediate", "ca_inter", "Cost of capital, leverage, capital budgeting, working capital, strategy formulation"),
  // CA Final
  s("ca", "ca-x1", "X-P1", "Final P1 · Financial Reporting", "CA Final", "ca_final", "Ind AS framework, revenue, financial instruments, business combinations, consolidation"),
  s("ca", "ca-x2", "X-P2", "Final P2 · Advanced Financial Management", "CA Final", "ca_final", "Risk management, security valuation, portfolio, derivatives, forex, mergers"),
  s("ca", "ca-x3", "X-P3", "Final P3 · Advanced Auditing and Ethics", "CA Final", "ca_final", "Quality control, risk assessment, group audits, CARO, reporting, professional ethics"),
  s("ca", "ca-x4", "X-P4", "Final P4 · Direct Tax and International Taxation", "CA Final", "ca_final", "Business income, capital gains, assessment, transfer pricing, DTAA, non-residents"),
  s("ca", "ca-x5", "X-P5", "Final P5 · Indirect Tax Laws", "CA Final", "ca_final", "GST in depth: supply, valuation, ITC, place of supply, procedures; customs and FTP"),
  s("ca", "ca-x6", "X-P6", "Final P6 · Integrated Business Solutions", "CA Final", "ca_final", "Multidisciplinary case studies with strategic management, open book"),
  // B.Com
  s("bcom", "bc-fa", "FA", "Financial Accounting", "Semester 1", "accounting", "Accounting principles, journal to final accounts, depreciation, partnership, non-profit accounts"),
  s("bcom", "bc-bom", "BOM", "Business Organisation and Management", "Semester 1", "management", "Forms of business, planning, organising, staffing, directing and controlling"),
  s("bcom", "bc-bmath", "BMAT", "Business Mathematics", "Semester 1", "quant", "Ratios, interest, annuities, matrices, calculus and linear programming for business"),
  s("bcom", "bc-comm", "COMM", "Business Communication", "Semester 1", "communication", "Communication process, barriers, letters, reports, presentations and digital communication"),
  s("bcom", "bc-law", "LAW", "Business Law", "Semester 2", "law", "Contract Act, Sale of Goods Act, Partnership and LLP Acts, Consumer Protection Act"),
  s("bcom", "bc-eco", "ECO", "Business Economics", "Semester 2", "economics", "Demand, elasticity, production, cost, markets, pricing and national income"),
  s("bcom", "bc-stat", "STAT", "Business Statistics", "Semester 2", "quant", "Data, averages, dispersion, correlation, regression, index numbers and probability"),
  s("bcom", "bc-corp", "CORP", "Corporate Accounting", "Semester 3", "accounting", "Shares, debentures, company final accounts, amalgamation, holding companies, liquidation"),
  s("bcom", "bc-claw", "CLAW", "Company Law", "Semester 3", "law", "Companies Act 2013: incorporation, documents, share capital, management, meetings, winding up"),
  s("bcom", "bc-cost", "COST", "Cost Accounting", "Semester 3", "accounting", "Cost concepts, materials, labour, overheads, job, process and contract costing"),
  s("bcom", "bc-tax", "ITAX", "Income Tax Law and Practice", "Semester 4", "tax", "Residential status, five heads of income, deductions, total income and tax computation"),
  s("bcom", "bc-gst", "GST", "Goods and Services Tax", "Semester 4", "tax", "GST structure, supply, levy, input tax credit, registration, invoices and returns"),
  s("bcom", "bc-mgmt", "MA", "Management Accounting", "Semester 5", "accounting", "Ratio analysis, cash flow, marginal costing, budgetary control and standard costing"),
  s("bcom", "bc-audit", "AUD", "Auditing and Corporate Governance", "Semester 5", "law", "Audit concepts, internal control, vouching, company audit, audit report and governance"),
  s("bcom", "bc-fm", "FM", "Financial Management", "Semester 5", "finance", "Time value, capital budgeting, cost of capital, capital structure, dividends, working capital"),
  s("bcom", "bc-bank", "BANK", "Banking and Insurance", "Semester 6", "finance", "Banking system, RBI, banker and customer, negotiable instruments, insurance principles"),
  s("bcom", "bc-mkt", "MKT", "Marketing Management", "Semester 6", "management", "Marketing concepts, environment, consumer behaviour, segmentation and the marketing mix"),
  s("bcom", "bc-hrm", "HRM", "Human Resource Management", "Semester 6", "management", "HR planning, recruitment, training, performance appraisal, compensation and relations"),
  // M.Com
  s("mcom", "mc-meco", "MECO", "Managerial Economics", "Semester 1", "economics", "Demand analysis, forecasting, production and cost, pricing, market structures, risk"),
  s("mcom", "mc-ob", "OB", "Organisational Behaviour", "Semester 1", "management", "Personality, perception, motivation, groups, leadership, conflict and change"),
  s("mcom", "mc-qt", "QT", "Quantitative Techniques", "Semester 1", "quant", "Probability distributions, sampling, hypothesis tests, ANOVA, chi-square, regression"),
  s("mcom", "mc-cfr", "CFR", "Corporate Financial Reporting", "Semester 1", "accounting", "Reporting framework, Ind AS, consolidation, segment reporting, emerging reporting"),
  s("mcom", "mc-rm", "RM", "Research Methodology", "Semester 2", "research", "Research design, sampling, data collection, scaling, analysis and report writing"),
  s("mcom", "mc-acma", "ACMA", "Advanced Cost and Management Accounting", "Semester 2", "accounting", "Activity-based costing, target and life-cycle costing, transfer pricing, performance measures"),
  s("mcom", "mc-fmp", "FMP", "Financial Management and Policy", "Semester 2", "finance", "Valuation, capital budgeting under risk, capital structure theories, dividend policy"),
  s("mcom", "mc-ctp", "CTP", "Corporate Tax Planning", "Semester 3", "tax", "Tax planning concepts, company taxation, MAT, tax planning in business decisions"),
  s("mcom", "mc-sapm", "SAPM", "Security Analysis and Portfolio Management", "Semester 3", "finance", "Return and risk, fundamental and technical analysis, EMH, portfolio theory, CAPM"),
  s("mcom", "mc-fmi", "FMI", "Financial Markets and Institutions", "Semester 3", "finance", "Money and capital markets, SEBI, RBI, banks, NBFCs, mutual funds and insurance"),
  s("mcom", "mc-ib", "IB", "International Business", "Semester 4", "management", "Trade theories, WTO, FDI, balance of payments, exchange rates and global strategy"),
  s("mcom", "mc-sm", "SM", "Strategic Management", "Semester 4", "management", "Vision, environment analysis, competitive strategy, corporate strategy and implementation"),
];
export const subjectsOf = (course: CourseId) => COURSE_SUBJECTS.filter(subject => subject.course === course);
