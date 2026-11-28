const fs = require('fs');
const solc = require('solc');

const source = fs.readFileSync('./contracts/ReliefLedger.sol', 'utf8');

function compileWith(name, settings) {
  const input = {
    language: 'Solidity',
    sources: {
      'ReliefLedger.sol': {
        content: source
      }
    },
    settings
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  console.log(`\n--- Compiling: ${name} ---`);
  if (output.errors) {
    let hasError = false;
    output.errors.forEach(err => {
      console.log(err.formattedMessage || err.message);
      if (err.severity === 'error') hasError = true;
    });
    if (!hasError) {
      console.log(`PASS (only non-fatal messages): ${name}`);
    }
  } else {
    console.log(`PASS: ${name} compiled with 0 errors and 0 warnings!`);
  }
}

compileWith("Standard (Optimizer OFF, viaIR OFF)", {
  optimizer: { enabled: false },
  outputSelection: { '*': { '*': ['*'] } }
});

compileWith("Production (Optimizer ON, 200 runs)", {
  optimizer: { enabled: true, runs: 200 },
  outputSelection: { '*': { '*': ['*'] } }
});

