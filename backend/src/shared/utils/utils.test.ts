import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { runBre } from './breEngine.js';
import { EmploymentMode } from '../constants/enums.js';
import { calculateInterest } from './interestCalculator.js';
import { hasPermission, hasAnyPermission } from '../rbac/hasPermission.js';
import { Permission } from '../rbac/permissions.js';
import { Role } from '../constants/enums.js';

describe('BRE Engine', () => {
  const validInput = {
    dob: new Date('1995-01-01'),
    monthlySalary: 50000,
    pan: 'ABCDE1234F',
    employmentMode: EmploymentMode.SALARIED,
  };

  it('approves eligible borrower', () => {
    const result = runBre(validInput);
    assert.equal(result.eligible, true);
  });

  it('rejects low salary', () => {
    const result = runBre({ ...validInput, monthlySalary: 20000 });
    assert.equal(result.eligible, false);
    assert.match(result.reason ?? '', /Salary/i);
  });

  it('rejects unemployed', () => {
    const result = runBre({ ...validInput, employmentMode: EmploymentMode.UNEMPLOYED });
    assert.equal(result.eligible, false);
  });

  it('rejects invalid PAN', () => {
    const result = runBre({ ...validInput, pan: 'INVALID' });
    assert.equal(result.eligible, false);
  });
});

describe('Interest Calculator', () => {
  it('calculates simple interest correctly', () => {
    const { interestAmount, totalRepayment } = calculateInterest(100000, 90);
    assert.equal(interestAmount, 2958.9);
    assert.equal(totalRepayment, 102958.9);
  });
});

describe('RBAC hasPermission', () => {
  it('grants admin wildcard access', () => {
    assert.equal(hasPermission(Role.ADMIN, Permission.LOAN_APPROVE), true);
  });

  it('grants sanction approve permission', () => {
    assert.equal(hasPermission(Role.SANCTION, Permission.LOAN_APPROVE), true);
  });

  it('denies sales approve permission', () => {
    assert.equal(hasPermission(Role.SALES, Permission.LOAN_APPROVE), false);
  });

  it('hasAnyPermission works for operations routes', () => {
    assert.equal(
      hasAnyPermission(Role.SALES, [Permission.SALES_VIEW, Permission.LOAN_APPROVE]),
      true,
    );
    assert.equal(
      hasAnyPermission(Role.COLLECTION, [Permission.SALES_VIEW, Permission.LOAN_APPROVE]),
      false,
    );
  });
});
