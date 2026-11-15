'use strict';
/**
 * Unified Test Runner for Travel Trip Application
 * Executes:
 * 1. Auth & Security Tests (Session validation, token rejection, admin protection)
 * 2. Resource Ownership & Isolation Tests (Trip, expense, travel map isolation)
 * 3. End-to-End Core Feature Flow Tests (Destinations, favorites, map, community, reviews, admin)
 */

const { fork } = require('child_process');
const path = require('path');

const testSuites = [
  { name: 'Auth & Security Suite', file: path.join(__dirname, 'auth.test.js') },
  { name: 'Resource Ownership Suite', file: path.join(__dirname, 'ownership.test.js') },
  { name: 'End-to-End Flows Suite', file: path.join(__dirname, 'test-flows.js') }
];

async function runSuite(suite) {
  return new Promise((resolve) => {
    console.log(`\n======================================================`);
    console.log(`▶ RUNNING: ${suite.name}`);
    console.log(`======================================================`);
    
    const child = fork(suite.file, [], { stdio: 'inherit' });
    
    child.on('exit', (code) => {
      resolve({ name: suite.name, code: code || 0 });
    });

    child.on('error', (err) => {
      console.error(`Error executing ${suite.name}:`, err);
      resolve({ name: suite.name, code: 1 });
    });
  });
}

async function runAll() {
  console.log(`\n======================================================`);
  console.log(`🚀 TRAVEL TRIP - AUTOMATED TEST SUITE RUNNER`);
  console.log(`======================================================`);

  const results = [];
  for (const suite of testSuites) {
    const res = await runSuite(suite);
    results.push(res);
  }

  console.log(`\n======================================================`);
  console.log(`📊 FINAL TEST RUN RESULTS SUMMARY:`);
  console.log(`======================================================`);

  let allPassed = true;
  for (const r of results) {
    if (r.code === 0) {
      console.log(`  ✅ ${r.name}: ALL TESTS PASSED`);
    } else {
      console.log(`  ❌ ${r.name}: FAILED (exit code ${r.code})`);
      allPassed = false;
    }
  }

  console.log(`======================================================\n`);

  if (!allPassed) {
    console.error('❌ Some test suites failed.');
    process.exit(1);
  } else {
    console.log('🎉 ALL TEST SUITES COMPLETED SUCCESSFULLY WITH 0 FAILURES!');
    process.exit(0);
  }
}

runAll();

