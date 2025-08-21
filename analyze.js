const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const fetch = require('node-fetch');

class PageAnalyzer {
  constructor() {
    this.results = {
      exactMatch: 0,
      contains: 0,
      topLinks: [],
      sections: {
        nav: 0,
        main: 0,
        footer: 0
      }
    };
  }
analyze(html) {
    const dom = new JSDOM(html);
    const document = dom.window.document;
     
    const links = Array.from(document.querySelectorAll('a'));
     
    this.results = {
      exactMatch: 0,
      contains: 0,
      topLinks: [],
      sections: {
        nav: 0,
        main: 0,
        footer: 0
      }
    };
 
    const linkTexts = {};
    const searchTerm = 'tasmania';

    links.forEach(link => {
      const text = link.textContent.trim();
      const lowerText = text.toLowerCase();
 
      if (lowerText === searchTerm) {
        this.results.exactMatch++;
      }
 
      if (lowerText.includes(searchTerm)) {
        this.results.contains++;
      }
 
      if (text) {
        linkTexts[text] = (linkTexts[text] || 0) + 1;
      }
    });
 
    this.results.topLinks = Object.entries(linkTexts)
      .map(([text, count]) => ({ text, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
 
    this.results.sections.nav = this.countLinksInSection(document, 'nav');
    this.results.sections.main = this.countLinksInSection(document, 'main');
    this.results.sections.footer = this.countLinksInSection(document, 'footer');

    return this.results;
  }
 
  countLinksInSection(document, sectionTag) {
    const section = document.querySelector(sectionTag);
    if (!section) return 0;
    
    return section.querySelectorAll('a').length;
  }
 
  async analyzeFile(filePath) {
    try {
      const html = fs.readFileSync(filePath, 'utf8');
      return this.analyze(html);
    } catch (error) {
      throw new Error(`Failed to read file: ${error.message}`);
    }
  }
 
  async analyzeUrl(url) {
    try { 
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);  

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'PageAnalyzer/1.0'
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      return this.analyze(html);
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timed out after 10 seconds');
      }
      throw new Error(`Failed to fetch URL: ${error.message}`);
    }
  }
}
 
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage:');
    console.log('  node analyze.js <file.html>');
    console.log('  node analyze.js --url <URL>');
    console.log('');
    console.log('Examples:');
    console.log('  node analyze.js sample.html');
    console.log('  node analyze.js --url https://roadgenius.com/campers/australia/');
    process.exit(1);
  }

  const analyzer = new PageAnalyzer();

  try {
    let results;

    if (args[0] === '--url' && args[1]) {
      console.log(`Analyzing URL: ${args[1]}`);
      results = await analyzer.analyzeUrl(args[1]);
    } else {
      const filePath = args[0];
      if (!fs.existsSync(filePath)) {
        console.error(`Error: File '${filePath}' not found`);
        process.exit(1);
      }
      console.log(`Analyzing file: ${filePath}`);
      results = await analyzer.analyzeFile(filePath);
    }
 
    console.log(JSON.stringify(results, null, 2));

  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}
 
module.exports = PageAnalyzer;
 
if (require.main === module) {
  main();
}