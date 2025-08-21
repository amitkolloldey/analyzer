# Page Analyzer

A Node.js command-line tool that analyzes HTML pages to count links and analyze page structure. Built for the Road Genius Web Developer coding assessment.

## Features

- ✅ Counts exact matches for "Tasmania" (case-insensitive)
- ✅ Counts links containing "Tasmania" anywhere in the text
- ✅ Finds top 5 most common link texts with counts
- ✅ Counts links in specific sections (nav, main, footer)
- ✅ Command-line interface for local files
- ✅ **BONUS**: Analyzes live URLs with timeout and error handling
- ✅ Comprehensive test suite
- ✅ Uses proper HTML parser (JSDOM, not regex)

## Installation

1. Clone or extract the project files
2. Install dependencies:

```bash
npm install
```

## Usage

### Analyze a local HTML file:
```bash
node analyze.js sample.html
```

### Analyze a live URL (bonus feature):
```bash
node analyze.js --url https://roadgenius.com/campers/australia/
```

### Run tests:
```bash
npm test
```

## Example Output

For the sample.html file:
```json
{
  "exactMatch": 2,
  "contains": 4,
  "topLinks": [
    {"text": "Tasmania", "count": 1},
    {"text": "TASMANIA", "count": 1},
    {"text": "Australia", "count": 1},
    {"text": "New Zealand", "count": 1},
    {"text": "Hobart, Tasmania", "count": 1}
  ],
  "sections": {
    "nav": 3,
    "main": 3,
    "footer": 2
  }
}
```

For the live Road Genius URL:
```json
{
  "exactMatch": 3,
  "contains": 4,
  "topLinks": [
    {"text": "Australia", "count": 6},
    {"text": "Canada", "count": 5},
    {"text": "France", "count": 5},
    {"text": "Germany", "count": 5},
    {"text": "Iceland", "count": 5}
  ],
  "sections": {
    "nav": 54,
    "main": 0,
    "footer": 0
  }
}
```

## Project Structure

```
├── analyze.js      # Main analyzer script
├── package.json    # Node.js dependencies and scripts
├── sample.html     # Test HTML file provided in assignment
├── test.js         # Test suite
└── README.md       # This file
```

## Technical Implementation

### Dependencies
- **jsdom**: Proper HTML parsing (not regex-based)
- **node-fetch**: HTTP requests for URL analysis (bonus feature)

### Key Features
- **Case-insensitive matching**: Handles Tasmania, TASMANIA, tasmania, etc.
- **Section analysis**: Uses CSS selectors to find nav, main, and footer sections
- **Error handling**: Graceful handling of missing files, network errors, and timeouts
- **Timeout protection**: 10-second timeout for URL requests
- **Proper HTML parsing**: Uses DOM methods, not string manipulation

## Test Coverage

The test suite includes 6 comprehensive tests:

1. **Link counting accuracy**: Verifies exact and contains matches
2. **Section detection**: Ensures nav, main, footer counting works
3. **Edge cases**: Handles empty HTML correctly
4. **Case sensitivity**: Tests all variations of "Tasmania"
5. **Link sorting**: Verifies top links are sorted by frequency
6. **Error handling**: Tests graceful failure modes

Run tests with: `npm test`

## What I Would Improve With More Time

### Performance Optimizations
- **Streaming parser** for very large HTML files
- **Caching mechanism** for repeated URL analysis
- **Parallel processing** for analyzing multiple files/URLs

### Feature Enhancements
- **Configuration file** support (custom search terms, output formats)
- **JSON/CSV export** options beyond console output
- **Regular expressions** support for custom link matching patterns
- **Recursive URL analysis** (analyze linked pages)
- **Visual reporting** with charts and graphs

### Developer Experience
- **TypeScript conversion** for better type safety
- **CLI argument parsing** library (commander.js) for better UX
- **Progress indicators** for long-running URL analysis
- **Verbose/debug modes** for troubleshooting

### Quality & Reliability
- **More comprehensive error handling** (malformed HTML, network issues)
- **Input validation** and sanitization
- **Memory usage optimization** for large documents
- **Cross-platform testing** (Windows, macOS, Linux)
- **Integration tests** with real websites
- **Performance benchmarking** and optimization

### Production Readiness
- **Docker containerization** for consistent deployment
- **Rate limiting** for URL analysis to be respectful
- **Request retries** with exponential backoff
- **Comprehensive logging** with different log levels
- **Metrics collection** and monitoring hooks

The current implementation prioritizes correctness and reliability within the 2-hour time constraint, focusing on the core requirements with a solid foundation for future enhancements.