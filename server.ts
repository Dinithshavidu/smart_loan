import express from "express";
import path from "path";
import cors from "cors";
import { Sequelize, DataTypes, Model, Op } from "sequelize";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- Database Connection ---
const DATABASE_URL = process.env.DATABASE_URL || "sqlite::memory:";
const isSqlite = DATABASE_URL.startsWith('sqlite:');

const sequelize = new Sequelize(DATABASE_URL, {
  dialect: isSqlite ? 'sqlite' : 'postgres',
  logging: false,
  dialectOptions: isSqlite ? {} : {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
});

// --- Models ---

interface UserInstance extends Model {
  id: string;
  email: string;
  password: string;
  name: string;
  phone_number: string;
  address: string;
  nic_number: string;
  role: string;
}

class User extends Model {}
User.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING, allowNull: true, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  phone_number: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.TEXT, allowNull: false },
  nic_number: { type: DataTypes.STRING, allowNull: false, unique: true },
  role: { 
    type: DataTypes.ENUM("SUPER_ADMIN", "LOAN_PROVIDER", "COLLECTOR", "USER"), 
    defaultValue: "USER" 
  },
}, { sequelize, modelName: 'user' });

class LoanType extends Model {}
LoanType.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  interestRate: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  durationType: { type: DataTypes.ENUM("DAY", "MONTH"), defaultValue: "MONTH" },
  defaultDuration: { type: DataTypes.INTEGER, defaultValue: 12 },
}, { sequelize, modelName: 'loanType' });

class Loan extends Model {}
Loan.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  balance: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  interestRate: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  duration: { type: DataTypes.INTEGER, allowNull: false },
  durationType: { type: DataTypes.ENUM("DAY", "MONTH"), defaultValue: "MONTH" },
  status: { 
    type: DataTypes.ENUM("PENDING", "ACTIVE", "PAID", "OVERDUE", "RESCHEDULED"), 
    defaultValue: "PENDING" 
  },
  customerId: { type: DataTypes.UUID },
  providerId: { type: DataTypes.UUID },
  collectorId: { type: DataTypes.UUID },
  loanTypeId: { type: DataTypes.UUID },
  installments: { type: DataTypes.JSONB, defaultValue: [] },
  rescheduleDate: { type: DataTypes.DATE },
  rescheduledBy: { type: DataTypes.UUID },
  rescheduledToId: { type: DataTypes.UUID },
}, { sequelize, modelName: 'loan' });

class Payment extends Model {}
Payment.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  type: { type: DataTypes.ENUM("CASH", "CHECK"), allowNull: false },
  checkDetails: { type: DataTypes.JSONB },
  status: { 
    type: DataTypes.ENUM("PENDING", "APPROVED", "REJECTED"), 
    defaultValue: "PENDING" 
  },
}, { sequelize, modelName: 'payment' });

// Associations
User.hasMany(Loan, { as: 'customerLoans', foreignKey: 'customerId' });
User.hasMany(Loan, { as: 'providedLoans', foreignKey: 'providerId' });
User.hasMany(Loan, { as: 'assignedLoans', foreignKey: 'collectorId' });
Loan.belongsTo(User, { as: 'customer', foreignKey: 'customerId' });
Loan.belongsTo(User, { as: 'provider', foreignKey: 'providerId' });
Loan.belongsTo(User, { as: 'collector', foreignKey: 'collectorId' });
Loan.belongsTo(User, { as: 'rescheduledByUser', foreignKey: 'rescheduledBy' });
Loan.belongsTo(LoanType, { foreignKey: 'loanTypeId' });
LoanType.hasMany(Loan, { foreignKey: 'loanTypeId' });

Loan.hasMany(Payment, { foreignKey: 'loanId' });
Payment.belongsTo(Loan, { foreignKey: 'loanId' });
Payment.belongsTo(User, { as: 'collector', foreignKey: 'collectorId' });

// --- Auth Middleware ---
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET || "fallback", (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- API Routes ---

app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name, role, phone_number, address, nic_number } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ 
      email: email || null, 
      password: hashedPassword, 
      name, 
      role,
      phone_number,
      address,
      nic_number 
    }) as UserInstance;
    res.status(201).json({ message: "Registration successful", user: { id: user.id, nic_number: user.nic_number } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, nic_number, password } = req.body;
    let where = {};
    if (email) where = { email };
    else if (nic_number) where = { nic_number };
    else return res.status(400).json({ error: "Email or NIC required" });

    const user: any = await User.findOne({ where });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, process.env.JWT_SECRET || "fallback");
    res.json({ token, user: { id: user.id, role: user.role, name: user.name, email: user.email, nic_number: user.nic_number } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/dashboard/stats", authenticateToken, async (req: any, res) => {
  try {
    const activePortfolio = await Loan.sum('balance', { where: { status: 'ACTIVE' } });
    const overdueCount = await Loan.count({ where: { status: 'OVERDUE' } });
    const pendingApprovals = await Payment.count({ where: { status: 'PENDING' } });
    
    res.json({
      activePortfolio: activePortfolio || 0,
      overdueCount,
      pendingApprovals,
      collectionRate: 94.2
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/ai/command", authenticateToken, async (req: any, res) => {
  try {
    const { command } = req.body;
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      Extract intent and relevant data from the following user command in a loan management system.
      Context: User Role is ${req.user.role}.
      Command: "${command}"
      
      Return JSON ONLY with:
      - intent: (e.g., 'SHOW_OVERDUE', 'CREATE_LOAN', 'SHOW_COLLECTIONS', 'APPROVE_PAYMENT', 'UNKNOWN')
      - targetUser: (if applicable)
      - amount: (if applicable)
      - duration: (if applicable)
      - rawMessage: The original command
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().replace(/```json/g, "").replace(/```/g, "").trim();
    const parsedAction = JSON.parse(text);
    res.json(parsedAction);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users/search", authenticateToken, async (req: any, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    
    const users = await User.findAll({
      where: { 
        [Op.and]: [
          { role: 'USER' },
          {
            [Op.or]: [
              { nic_number: { [Op.like]: `%${q}%` } },
              { name: { [Op.like]: `%${q}%` } }
            ]
          }
        ]
      },
      limit: 8,
      attributes: ['id', 'name', 'nic_number', 'phone_number', 'address']
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/payments", authenticateToken, async (req: any, res) => {
  try {
    const { loanId, amount, type, checkDetails } = req.body;
    const loan = await Loan.findByPk(loanId);
    
    if (!loan) return res.status(404).json({ error: "Loan not found" });

    const payment = await Payment.create({
      loanId,
      amount,
      type,
      checkDetails,
      status: type === 'CASH' ? 'APPROVED' : 'PENDING',
      collectorId: req.user.id
    });

    if (type === 'CASH') {
      // Deduct from loan balance immediately for cash
      const newBalance = Number(loan.get('balance')) - Number(amount);
      await loan.update({ 
        balance: newBalance,
        status: newBalance <= 0 ? 'PAID' : loan.get('status')
      });
    }

    res.status(201).json(payment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users/nic/:nic", authenticateToken, async (req: any, res) => {
  try {
    const user = await User.findOne({ 
      where: { nic_number: req.params.nic },
      include: [{ 
        model: Loan, 
        as: 'customerLoans',
        order: [['createdAt', 'DESC']]
      }]
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/loan-types", authenticateToken, async (req: any, res) => {
  try {
    const types = await LoanType.findAll();
    res.json(types);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/loan-types", authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'SUPER_ADMIN') return res.sendStatus(403);
  try {
    const type = await LoanType.create(req.body);
    res.status(201).json(type);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users", authenticateToken, async (req: any, res) => {
  try {
    const { role, nic } = req.query;
    let where: any = {};
    if (role) where.role = role;
    if (nic) where.nic_number = { [Op.like]: `%${nic}%` };
    
    const users = await User.findAll({ 
      where,
      attributes: { exclude: ['password'] } 
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/loans", authenticateToken, async (req: any, res) => {
  try {
    const { customerId, loanTypeId, amount, interestRate, duration, durationType } = req.body;
    
    const installments = [];
    const totalAmount = Number(amount) * (1 + Number(interestRate)/100);
    const instCount = Number(duration);
    const instAmount = totalAmount / (instCount || 1);
    
    if (instCount > 0) {
      for (let i = 1; i <= instCount; i++) {
          const dueDate = new Date();
          if (durationType === 'MONTH') {
            dueDate.setMonth(dueDate.getMonth() + i);
          } else {
            dueDate.setDate(dueDate.getDate() + i);
          }
          installments.push({ dueDate, amount: instAmount, status: 'PENDING' });
      }
    }

    const loan = await Loan.create({
      customerId,
      loanTypeId,
      providerId: req.user.id,
      amount,
      balance: totalAmount,
      interestRate,
      duration,
      durationType,
      status: 'ACTIVE',
      installments
    });
    res.status(201).json(loan);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/loans/:id", authenticateToken, async (req: any, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id, {
      include: [
        { model: User, as: 'customer', attributes: ['name', 'nic_number', 'phone_number', 'address'] },
        { model: User, as: 'provider', attributes: ['name'] },
        { model: User, as: 'collector', attributes: ['name'] },
        { model: User, as: 'rescheduledByUser', attributes: ['name'] },
        { model: LoanType },
        { 
          model: Payment,
          include: [{ model: User, as: 'collector', attributes: ['name'] }]
        }
      ]
    });
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    res.json(loan);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/loans/:id/reschedule", authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'LOAN_PROVIDER') {
    return res.sendStatus(403);
  }
  try {
    const { loanTypeId, duration, durationType, interestRate } = req.body;
    const oldLoan = await Loan.findByPk(req.params.id);
    if (!oldLoan) return res.status(404).json({ error: "Loan not found" });

    const remainingBalance = Number(oldLoan.get('balance'));
    if (remainingBalance <= 0) return res.status(400).json({ error: "No balance to reschedule" });

    // Mark old loan as RESCHEDULED
    await oldLoan.update({ 
      status: 'RESCHEDULED',
      rescheduleDate: new Date(),
      rescheduledBy: req.user.id
    });

    // Create new loan from remaining balance
    const totalAmount = remainingBalance * (1 + Number(interestRate)/100);
    const instCount = Number(duration);
    const instAmount = totalAmount / (instCount || 1);
    
    const installments = [];
    if (instCount > 0) {
      for (let i = 1; i <= instCount; i++) {
          const dueDate = new Date();
          if (durationType === 'MONTH') {
            dueDate.setMonth(dueDate.getMonth() + i);
          } else {
            dueDate.setDate(dueDate.getDate() + i);
          }
          installments.push({ dueDate, amount: instAmount, status: 'PENDING' });
      }
    }

    const newLoan = await Loan.create({
      customerId: oldLoan.get('customerId'),
      loanTypeId,
      providerId: req.user.id,
      collectorId: oldLoan.get('collectorId'),
      amount: remainingBalance,
      balance: totalAmount,
      interestRate,
      duration,
      durationType,
      status: 'ACTIVE',
      installments
    });

    await oldLoan.update({ rescheduledToId: (newLoan as any).id });

    res.status(201).json(newLoan);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/loans/:id/settle", authenticateToken, async (req: any, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id);
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    
    const currentBalance = Number(loan.get('balance'));
    
    const payment = await Payment.create({
      loanId: loan.get('id'),
      amount: currentBalance,
      type: 'CASH',
      status: 'APPROVED',
      collectorId: req.user.id
    });

    await loan.update({ 
      balance: 0,
      status: 'PAID'
    });

    res.json({ message: "Loan settled successfully", payment });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.patch("/api/loans/:id", authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'LOAN_PROVIDER') {
    return res.sendStatus(403);
  }
  try {
    const loan = await Loan.findByPk(req.params.id);
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    
    await loan.update(req.body);
    res.json(loan);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/payments/:id", authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'SUPER_ADMIN') {
    return res.sendStatus(403);
  }
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    
    const loan = await Loan.findByPk(payment.get('loanId') as string);
    if (loan) {
      await loan.increment('balance', { by: payment.get('amount') as number });
    }
    
    await payment.destroy();
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/loans", authenticateToken, async (req: any, res) => {
  try {
    let where: any = {};
    if (req.user.role === 'USER') {
      where.customerId = req.user.id;
    } else if (req.user.role === 'LOAN_PROVIDER') {
      where.providerId = req.user.id;
    } else if (req.user.role === 'COLLECTOR') {
      where.collectorId = req.user.id;
    }
    
    const loans = await Loan.findAll({
      where,
      include: [
        { model: User, as: 'customer', attributes: ['name', 'nic_number'] },
        { model: User, as: 'provider', attributes: ['name'] },
        { model: LoanType }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(loans);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- Server Startup & Vite Middleware ---

async function startServer() {
  // Start listening immediately to avoid blocking the preview
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Serendix running at http://localhost:${PORT}`);
  });

  try {
    await sequelize.authenticate();
    console.log("✅ Connected to Database");
    await sequelize.sync({ alter: true }); 
    
    // Seed demo users if empty
    const userCount = await User.count();
    if (userCount === 0) {
      console.log("🌱 Seeding comprehensive demo data...");
      const hashedPassword = await bcrypt.hash("password123", 10);
      
      const demoUsers = [
        { name: "Jagath Perera", role: "SUPER_ADMIN", email: "admin@serendix.lk", nic: "751234567V", phone: "0771234567", addr: "No 45, Galle Road, Colombo 03" },
        { name: "Dilhara Silva", role: "LOAN_PROVIDER", email: "provider@serendix.lk", nic: "821234567V", phone: "0772345678", addr: "12/A, Kandy Road, Gampaha" },
        { name: "Priyani Jayawardena", role: "COLLECTOR", email: "collector@serendix.lk", nic: "881234567V", phone: "0773456789", addr: "No 7, Temple Road, Negombo" },
        { name: "Sunil Kulasekara", role: "USER", email: "customer@serendix.lk", nic: "951234567V", phone: "0774567890", addr: "567, Peradeniya Road, Kandy" },
        { name: "Amara Siriwardena", role: "USER", email: "customer2@serendix.lk", nic: "921234567V", phone: "0775678901", addr: "89, Main Street, Kurunegala" },
        { name: "Kamali Fonseka", role: "USER", email: "customer3@serendix.lk", nic: "981234567V", phone: "0776789012", addr: "No 4, Highlevel Road, Nugegoda" },
        { name: "Ruwan Kumara", role: "COLLECTOR", email: "collector2@serendix.lk", nic: "851234567V", phone: "0777890123", addr: "15, Station Road, Panadura" }
      ];

      const createdUsers: any = {};
      for (const u of demoUsers) {
        const user = await User.create({
          name: u.name,
          email: u.email,
          password: hashedPassword,
          role: u.role,
          nic_number: u.nic,
          phone_number: u.phone,
          address: u.addr
        });
        createdUsers[u.email] = user;
      }

      // Seed loan types
      const fixedType: any = await LoanType.create({ 
        name: "Fixed Monthly", 
        description: "Standard fixed rate monthly repayments", 
        interestRate: 12.5, 
        durationType: "MONTH", 
        defaultDuration: 12 
      });
      
      const dailyType: any = await LoanType.create({ 
        name: "Daily Recovery", 
        description: "Microfinance style daily recovery loan", 
        interestRate: 15, 
        durationType: "DAY", 
        defaultDuration: 30 
      });

      // Seed initial loans
      const initialLoans = [
        { customer: "customer@serendix.lk", type: fixedType, amount: 50000, duration: 6, durationType: "MONTH", status: "ACTIVE" },
        { customer: "customer2@serendix.lk", type: dailyType, amount: 15000, duration: 30, durationType: "DAY", status: "ACTIVE" },
        { customer: "customer3@serendix.lk", type: fixedType, amount: 100000, duration: 12, durationType: "MONTH", status: "ACTIVE" }
      ];

      for (const l of initialLoans) {
        const amount = l.amount;
        const interestRate = l.type.get('interestRate');
        const duration = l.duration;
        const totalAmount = amount * (1 + Number(interestRate)/100);
        
        const installments = [];
        const instAmount = totalAmount / duration;
        for (let i = 1; i <= duration; i++) {
          const dueDate = new Date();
          if (l.durationType === 'MONTH') dueDate.setMonth(dueDate.getMonth() + i);
          else dueDate.setDate(dueDate.getDate() + i);
          installments.push({ dueDate, amount: instAmount, status: 'PENDING' });
        }

        await Loan.create({
          customerId: createdUsers[l.customer].id,
          providerId: createdUsers["provider@serendix.lk"].id,
          collectorId: createdUsers["collector@serendix.lk"].id,
          loanTypeId: l.type.id,
          amount: amount,
          balance: totalAmount,
          interestRate: interestRate,
          duration: duration,
          durationType: l.durationType,
          status: l.status,
          installments
        });
      }
    }
  } catch (err) {
    console.error("❌ Database connection error (Non-blocking):", err);
  }
  
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

startServer();
