import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialBankState, executeBankCommand } from './minibank';

test('register creates account and enforces 4-digit PIN', () => {
  const s0 = createInitialBankState('10:00');
  const bad = executeBankCommand(s0, 'register alice 12', '10:01');
  assert.equal(bad.kind, 'error');
  assert.equal(bad.nextState.accounts.alice, undefined);

  const ok = executeBankCommand(s0, 'register alice 4321', '10:02');
  assert.equal(ok.kind, 'output');
  assert.equal(ok.nextState.currentUser, 'alice');
  assert.equal(ok.nextState.accounts.alice.balance, 0);
});

test('deposit, withdraw, and insufficient funds checks work properly', () => {
  const s0 = createInitialBankState('10:00');
  const s1 = executeBankCommand(s0, 'register bob 1234', '10:01').nextState;
  const dep = executeBankCommand(s1, 'deposit 500', '10:02');
  assert.equal(dep.kind, 'output');
  assert.equal(dep.nextState.accounts.bob.balance, 500);

  const over = executeBankCommand(dep.nextState, 'withdraw 800', '10:03');
  assert.equal(over.kind, 'error');
  assert.match(over.message, /Insufficient funds/);
  assert.equal(over.nextState.accounts.bob.balance, 500);

  const wd = executeBankCommand(dep.nextState, 'withdraw 150', '10:04');
  assert.equal(wd.kind, 'output');
  assert.equal(wd.nextState.accounts.bob.balance, 350);
  assert.equal(wd.nextState.accounts.bob.transactions.length, 3);
});

test('transfer moves balance atomically between accounts', () => {
  const s0 = createInitialBankState('10:00');
  const res = executeBankCommand(s0, 'transfer ali 250', '10:05');
  assert.equal(res.kind, 'output');
  assert.equal(res.nextState.accounts.zufar.balance, 1000);
  assert.equal(res.nextState.accounts.ali.balance, 650);
});
