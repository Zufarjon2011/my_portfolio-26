import type { BankAccount, BankState, BankTransaction } from './types';

export interface CommandResult {
  nextState: BankState;
  kind: 'output' | 'error' | 'info';
  message: string;
  javaSnippet: string;
  clear?: boolean;
}

const SNIPPETS = {
  help: `// MiniBank-PP- Command Dispatcher
switch (cmd.toLowerCase()) {
  case "register" -> authService.register(user, pin);
  case "login"    -> authService.login(user, pin);
  case "deposit"  -> bankService.deposit(current, amount);
  case "withdraw" -> bankService.withdraw(current, amount);
  case "transfer" -> bankService.transfer(current, target, amount);
  case "history"  -> ledger.printHistory(current);
  case "balance"  -> System.out.println(current.getBalance());
}`,
  register: `public Account register(String username, String pin) {
  if (accounts.containsKey(username)) {
    throw new IllegalArgumentException("Account exists");
  }
  if (!pin.matches("\\\\d{4}")) {
    throw new IllegalArgumentException("PIN must be 4 digits");
  }
  Account acc = new Account(username, pin, 0.0);
  accounts.put(username, acc);
  fileStore.save(accounts);
  return acc;
}`,
  login: `public Account login(String username, String pin) {
  Account acc = accounts.get(username);
  if (acc == null || !acc.verifyPin(pin)) {
    throw new SecurityException("Invalid credentials");
  }
  this.currentUser = acc.getUsername();
  return acc;
}`,
  logout: `public void logout() {
  this.currentUser = null;
  System.out.println("Session closed.");
}`,
  deposit: `public void deposit(Account acc, double amount) {
  if (amount <= 0) {
    throw new IllegalArgumentException("Amount must be > 0");
  }
  acc.setBalance(acc.getBalance() + amount);
  acc.addTransaction(Type.DEPOSIT, amount, "Deposit");
  fileStore.save(accounts);
}`,
  withdraw: `public void withdraw(Account acc, double amount) {
  if (amount <= 0) {
    throw new IllegalArgumentException("Amount must be > 0");
  }
  if (acc.getBalance() < amount) {
    throw new IllegalStateException("Insufficient funds");
  }
  acc.setBalance(acc.getBalance() - amount);
  acc.addTransaction(Type.WITHDRAW, amount, "Withdrawal");
  fileStore.save(accounts);
}`,
  transfer: `public void transfer(Account from, Account to, double amount) {
  if (from.getBalance() < amount) {
    throw new IllegalStateException("Insufficient funds");
  }
  from.debit(amount, "Transfer to " + to.getUsername());
  to.credit(amount, "Transfer from " + from.getUsername());
  fileStore.save(accounts);
}`,
  balance: `public double getBalance(Account acc) {
  return acc.getBalance();
}`,
  history: `public void printHistory(Account acc) {
  for (Transaction tx : acc.getTransactions()) {
    System.out.printf("#%02d  %-12s  %8.2f  bal=%.2f%n",
      tx.getId(), tx.getType(), tx.getAmount(), tx.getBalanceAfter());
  }
}`,
  accounts: `public Set<String> listAccounts() {
  return Collections.unmodifiableSet(accounts.keySet());
}`,
};

export function createInitialBankState(now = '09:00'): BankState {
  return {
    accounts: {
      zufar: {
        username: 'zufar',
        pin: '2026',
        balance: 1250,
        createdAt: now,
        transactions: [
          {
            id: 1,
            timestamp: now,
            type: 'REGISTER',
            amount: 0,
            balanceAfter: 0,
            note: 'Account opened',
          },
          {
            id: 2,
            timestamp: now,
            type: 'DEPOSIT',
            amount: 1250,
            balanceAfter: 1250,
            note: 'Starter demo deposit',
          },
        ],
      },
      ali: {
        username: 'ali',
        pin: '1111',
        balance: 400,
        createdAt: now,
        transactions: [
          {
            id: 3,
            timestamp: now,
            type: 'REGISTER',
            amount: 0,
            balanceAfter: 0,
            note: 'Account opened',
          },
          {
            id: 4,
            timestamp: now,
            type: 'DEPOSIT',
            amount: 400,
            balanceAfter: 400,
            note: 'Starter demo deposit',
          },
        ],
      },
    },
    currentUser: 'zufar',
    nextTxId: 5,
  };
}

function fmtMoney(n: number): string {
  return `$${n.toFixed(2)}`;
}

function cloneAccount(acc: BankAccount): BankAccount {
  return {
    ...acc,
    transactions: [...acc.transactions],
  };
}

export function executeBankCommand(
  state: BankState,
  rawInput: string,
  timestamp = new Date().toTimeString().slice(0, 5)
): CommandResult {
  const input = rawInput.trim();
  if (!input) {
    return {
      nextState: state,
      kind: 'error',
      message: 'Enter a command. Type "help" to list available commands.',
      javaSnippet: SNIPPETS.help,
    };
  }

  const parts = input.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  if (cmd === 'clear') {
    return {
      nextState: state,
      kind: 'info',
      message: 'Console cleared.',
      javaSnippet: SNIPPETS.help,
      clear: true,
    };
  }

  if (cmd === 'help') {
    return {
      nextState: state,
      kind: 'info',
      message: [
        'Available commands:',
        '  register <user> <4-digit-pin>   Create a new account',
        '  login <user> <pin>              Sign in to an account',
        '  logout                          Sign out of current account',
        '  balance                         Show current balance',
        '  deposit <amount>                Add funds',
        '  withdraw <amount>               Withdraw funds',
        '  transfer <user> <amount>        Send funds to another user',
        '  history                         Show transaction ledger',
        '  accounts                        List demo usernames',
        '  clear                           Clear terminal output',
      ].join('\n'),
      javaSnippet: SNIPPETS.help,
    };
  }

  if (cmd === 'accounts') {
    const list = Object.values(state.accounts).map(
      (a) => `  - ${a.username}${state.currentUser === a.username ? ' (active)' : ''}  ${fmtMoney(a.balance)}`
    );
    return {
      nextState: state,
      kind: 'output',
      message: `Registered accounts (${list.length}):\n${list.join('\n')}`,
      javaSnippet: SNIPPETS.accounts,
    };
  }

  if (cmd === 'register') {
    const [rawUser, pin] = args;
    if (!rawUser || !pin) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Usage: register <username> <4-digit-pin>',
        javaSnippet: SNIPPETS.register,
      };
    }
    const username = rawUser.toLowerCase();
    if (!/^[a-z0-9_]{2,16}$/.test(username)) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Username must be 2-16 letters, numbers, or underscores.',
        javaSnippet: SNIPPETS.register,
      };
    }
    if (!/^\d{4}$/.test(pin)) {
      return {
        nextState: state,
        kind: 'error',
        message: 'PIN must be exactly 4 digits.',
        javaSnippet: SNIPPETS.register,
      };
    }
    if (state.accounts[username]) {
      return {
        nextState: state,
        kind: 'error',
        message: `Account "${username}" already exists.`,
        javaSnippet: SNIPPETS.register,
      };
    }
    const tx: BankTransaction = {
      id: state.nextTxId,
      timestamp,
      type: 'REGISTER',
      amount: 0,
      balanceAfter: 0,
      note: 'Account opened',
    };
    const nextState: BankState = {
      ...state,
      currentUser: username,
      nextTxId: state.nextTxId + 1,
      accounts: {
        ...state.accounts,
        [username]: {
          username,
          pin,
          balance: 0,
          createdAt: timestamp,
          transactions: [tx],
        },
      },
    };
    return {
      nextState,
      kind: 'output',
      message: `Account "${username}" created and signed in. Balance: ${fmtMoney(0)}`,
      javaSnippet: SNIPPETS.register,
    };
  }

  if (cmd === 'login') {
    const [rawUser, pin] = args;
    if (!rawUser || !pin) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Usage: login <username> <pin>',
        javaSnippet: SNIPPETS.login,
      };
    }
    const username = rawUser.toLowerCase();
    const acc = state.accounts[username];
    if (!acc || acc.pin !== pin) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Invalid username or PIN. (Demo: zufar / 2026 or ali / 1111)',
        javaSnippet: SNIPPETS.login,
      };
    }
    return {
      nextState: { ...state, currentUser: username },
      kind: 'output',
      message: `Signed in as "${username}". Current balance: ${fmtMoney(acc.balance)}`,
      javaSnippet: SNIPPETS.login,
    };
  }

  if (cmd === 'logout') {
    if (!state.currentUser) {
      return {
        nextState: state,
        kind: 'info',
        message: 'No user is currently signed in.',
        javaSnippet: SNIPPETS.logout,
      };
    }
    const prev = state.currentUser;
    return {
      nextState: { ...state, currentUser: null },
      kind: 'output',
      message: `Signed out from "${prev}".`,
      javaSnippet: SNIPPETS.logout,
    };
  }

  // Remaining commands require an active session
  if (!state.currentUser || !state.accounts[state.currentUser]) {
    return {
      nextState: state,
      kind: 'error',
      message: 'Please sign in first: login zufar 2026',
      javaSnippet: SNIPPETS.login,
    };
  }

  const active = cloneAccount(state.accounts[state.currentUser]);

  if (cmd === 'balance') {
    return {
      nextState: state,
      kind: 'output',
      message: `${active.username} balance: ${fmtMoney(active.balance)}`,
      javaSnippet: SNIPPETS.balance,
    };
  }

  if (cmd === 'deposit') {
    const amount = Number(args[0]);
    if (!args[0] || !Number.isFinite(amount) || amount <= 0) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Usage: deposit <positive amount>',
        javaSnippet: SNIPPETS.deposit,
      };
    }
    const rounded = Math.round(amount * 100) / 100;
    active.balance = Math.round((active.balance + rounded) * 100) / 100;
    active.transactions.push({
      id: state.nextTxId,
      timestamp,
      type: 'DEPOSIT',
      amount: rounded,
      balanceAfter: active.balance,
      note: 'Cash deposit',
    });
    return {
      nextState: {
        ...state,
        nextTxId: state.nextTxId + 1,
        accounts: { ...state.accounts, [active.username]: active },
      },
      kind: 'output',
      message: `Deposited ${fmtMoney(rounded)}. New balance: ${fmtMoney(active.balance)}`,
      javaSnippet: SNIPPETS.deposit,
    };
  }

  if (cmd === 'withdraw') {
    const amount = Number(args[0]);
    if (!args[0] || !Number.isFinite(amount) || amount <= 0) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Usage: withdraw <positive amount>',
        javaSnippet: SNIPPETS.withdraw,
      };
    }
    const rounded = Math.round(amount * 100) / 100;
    if (active.balance < rounded) {
      return {
        nextState: state,
        kind: 'error',
        message: `Insufficient funds. Available balance: ${fmtMoney(active.balance)}`,
        javaSnippet: SNIPPETS.withdraw,
      };
    }
    active.balance = Math.round((active.balance - rounded) * 100) / 100;
    active.transactions.push({
      id: state.nextTxId,
      timestamp,
      type: 'WITHDRAW',
      amount: rounded,
      balanceAfter: active.balance,
      note: 'Withdrawal',
    });
    return {
      nextState: {
        ...state,
        nextTxId: state.nextTxId + 1,
        accounts: { ...state.accounts, [active.username]: active },
      },
      kind: 'output',
      message: `Withdrew ${fmtMoney(rounded)}. New balance: ${fmtMoney(active.balance)}`,
      javaSnippet: SNIPPETS.withdraw,
    };
  }

  if (cmd === 'transfer') {
    const [rawTarget, rawAmount] = args;
    const amount = Number(rawAmount);
    if (!rawTarget || !rawAmount || !Number.isFinite(amount) || amount <= 0) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Usage: transfer <recipient> <positive amount>',
        javaSnippet: SNIPPETS.transfer,
      };
    }
    const targetName = rawTarget.toLowerCase();
    if (targetName === active.username) {
      return {
        nextState: state,
        kind: 'error',
        message: 'Cannot transfer funds to the same account.',
        javaSnippet: SNIPPETS.transfer,
      };
    }
    const targetOrig = state.accounts[targetName];
    if (!targetOrig) {
      return {
        nextState: state,
        kind: 'error',
        message: `Recipient "${targetName}" not found. Type "accounts" to list users.`,
        javaSnippet: SNIPPETS.transfer,
      };
    }
    const rounded = Math.round(amount * 100) / 100;
    if (active.balance < rounded) {
      return {
        nextState: state,
        kind: 'error',
        message: `Insufficient funds. Available balance: ${fmtMoney(active.balance)}`,
        javaSnippet: SNIPPETS.transfer,
      };
    }
    const target = cloneAccount(targetOrig);
    active.balance = Math.round((active.balance - rounded) * 100) / 100;
    target.balance = Math.round((target.balance + rounded) * 100) / 100;
    active.transactions.push({
      id: state.nextTxId,
      timestamp,
      type: 'TRANSFER_OUT',
      amount: rounded,
      counterparty: target.username,
      balanceAfter: active.balance,
      note: `Transfer to ${target.username}`,
    });
    target.transactions.push({
      id: state.nextTxId + 1,
      timestamp,
      type: 'TRANSFER_IN',
      amount: rounded,
      counterparty: active.username,
      balanceAfter: target.balance,
      note: `Transfer from ${active.username}`,
    });
    return {
      nextState: {
        ...state,
        nextTxId: state.nextTxId + 2,
        accounts: {
          ...state.accounts,
          [active.username]: active,
          [target.username]: target,
        },
      },
      kind: 'output',
      message: `Transferred ${fmtMoney(rounded)} to "${target.username}". Your new balance: ${fmtMoney(active.balance)}`,
      javaSnippet: SNIPPETS.transfer,
    };
  }

  if (cmd === 'history') {
    const rows = active.transactions.map((tx) => {
      const amt = tx.amount > 0 ? fmtMoney(tx.amount) : '—';
      return `#${String(tx.id).padStart(2, '0')}  ${tx.timestamp}  ${tx.type.padEnd(12, ' ')}  ${amt.padStart(9, ' ')}  bal=${fmtMoney(tx.balanceAfter)}  (${tx.note})`;
    });
    return {
      nextState: state,
      kind: 'output',
      message: `Transaction ledger for "${active.username}":\n${rows.join('\n')}`,
      javaSnippet: SNIPPETS.history,
    };
  }

  return {
    nextState: state,
    kind: 'error',
    message: `Unknown command "${cmd}". Type "help" to see all commands.`,
    javaSnippet: SNIPPETS.help,
  };
}
