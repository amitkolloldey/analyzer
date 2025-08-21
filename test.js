const PageAnalyzer = require('./analyze.js');
const fs = require('fs');
 
class TestRunner {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }

  test(name, testFn) {
    this.tests.push({ name, testFn });
  }

  async run() {
    console.log('Running Page Analyzer Tests...\n');

    for (const { name, testFn } of this.tests) {
      try {
        await testFn();
        console.log(`✅ PASS: ${name}`);
        this.passed++;
      } catch (error) {
        console.log(`❌ FAIL: ${name}`);
        console.log(`   Error: ${error.message}\n`);
        this.failed++;
      }
    }

    console.log(`\nTest Results: ${this.passed} passed, ${this.failed} failed`);
    
    if (this.failed > 0) {
      process.exit(1);
    }
  }

  assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed');
    }
  }

  assertEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `Expected ${expected}, got ${actual}`);
    }
  }

  assertDeepEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(message || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  }
}

const runner = new TestRunner();
 
runner.test('Link counting is correct', async () => {
  const analyzer = new PageAnalyzer();
  const results = await analyzer.analyzeFile('sample.html');
 
  runner.assertEqual(results.exactMatch, 2, 'Should find 2 exact matches for Tasmania');
 
  runner.assertEqual(results.contains, 4, 'Should find 4 links containing Tasmania');
 
  runner.assert(Array.isArray(results.topLinks), 'topLinks should be an array');
  runner.assert(results.topLinks.length > 0, 'Should have at least one top link');
   
  results.topLinks.forEach(link => {
    runner.assert(typeof link.text === 'string', 'Link text should be a string');
    runner.assert(typeof link.count === 'number', 'Link count should be a number');
    runner.assert(link.count > 0, 'Link count should be positive');
  });
});
 
runner.test('Section detection works', async () => {
  const analyzer = new PageAnalyzer();
  const results = await analyzer.analyzeFile('sample.html');
 
  runner.assertEqual(results.sections.nav, 3, 'Nav section should have 3 links');
  runner.assertEqual(results.sections.main, 3, 'Main section should have 3 links');
  runner.assertEqual(results.sections.footer, 2, 'Footer section should have 2 links');
 
  const totalSectionLinks = results.sections.nav + results.sections.main + results.sections.footer;
  runner.assertEqual(totalSectionLinks, 8, 'Total section links should equal 8');
});
 
runner.test('Handles empty HTML correctly', () => {
  const analyzer = new PageAnalyzer();
  const emptyHtml = '<html><body></body></html>';
  const results = analyzer.analyze(emptyHtml);

  runner.assertEqual(results.exactMatch, 0, 'Empty HTML should have 0 exact matches');
  runner.assertEqual(results.contains, 0, 'Empty HTML should have 0 contains matches');
  runner.assertEqual(results.topLinks.length, 0, 'Empty HTML should have no top links');
  runner.assertEqual(results.sections.nav, 0, 'Empty HTML should have 0 nav links');
  runner.assertEqual(results.sections.main, 0, 'Empty HTML should have 0 main links');
  runner.assertEqual(results.sections.footer, 0, 'Empty HTML should have 0 footer links');
});

runner.test('Case insensitive matching works', () => {
  const analyzer = new PageAnalyzer();
  const testHtml = `
    <html><body>
      <nav>
        <a href="/test1">tasmania</a>
        <a href="/test2">Tasmania</a>
        <a href="/test3">TASMANIA</a>
        <a href="/test4">TaSmAnIa</a>
      </nav>
    </body></html>
  `;
  
  const results = analyzer.analyze(testHtml);
  
  runner.assertEqual(results.exactMatch, 4, 'Should match Tasmania in all cases');
  runner.assertEqual(results.contains, 4, 'Should contain Tasmania in all cases');
});
 
runner.test('Top links are sorted correctly', () => {
  const analyzer = new PageAnalyzer();
  const testHtml = `
    <html><body>
      <nav>
        <a href="/test1">Link A</a>
        <a href="/test2">Link B</a>
        <a href="/test3">Link A</a>
        <a href="/test4">Link C</a>
        <a href="/test5">Link A</a>
        <a href="/test6">Link B</a>
      </nav>
    </body></html>
  `;
  
  const results = analyzer.analyze(testHtml);
   
  runner.assertEqual(results.topLinks[0].text, 'Link A', 'Most frequent link should be first');
  runner.assertEqual(results.topLinks[0].count, 3, 'Link A should appear 3 times');
  runner.assertEqual(results.topLinks[1].text, 'Link B', 'Second most frequent should be second');
  runner.assertEqual(results.topLinks[1].count, 2, 'Link B should appear 2 times');
  runner.assertEqual(results.topLinks[2].text, 'Link C', 'Least frequent should be last');
  runner.assertEqual(results.topLinks[2].count, 1, 'Link C should appear 1 time');
});
 
runner.test('Handles missing files gracefully', async () => {
  const analyzer = new PageAnalyzer();
  
  try {
    await analyzer.analyzeFile('nonexistent-file.html');
    runner.assert(false, 'Should throw error for missing file');
  } catch (error) {
    runner.assert(error.message.includes('Failed to read file'), 'Should provide meaningful error message');
  }
});
 
runner.run();