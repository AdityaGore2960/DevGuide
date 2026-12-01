const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doc = require('../models/Doc');

dotenv.config();

const sampleDocs = [
  {
    title: 'HTML Forms',
    slug: 'html-forms',
    category: 'html',
    summary: 'Collect user input using form elements like inputs, labels, and submit buttons.',
    content:
      'HTML forms allow visitors to enter data and send it to a server or handle it with JavaScript. Always pair each input with a label using matching for and id attributes so screen readers and users know what each field expects.',
    syntax: '<form action="/submit" method="POST">\n  <label for="email">Email</label>\n  <input id="email" type="email" name="email" required />\n  <button type="submit">Submit</button>\n</form>',
    examples: [
      {
        title: 'Simple Login Form',
        code: '<form>\n  <label for="username">Username</label>\n  <input id="username" type="text" required />\n  <button type="submit">Log In</button>\n</form>',
        output: 'Renders a text box labeled Username and a Log In button.',
      },
    ],
    commonMistakes: [
      'Forgetting the name attribute on inputs when submitting to a server.',
      'Using placeholder text instead of a real <label> element.',
    ],
    tags: ['html', 'forms', 'input', 'accessibility'],
    relatedTopics: ['html-semantic-tags'],
  },
  {
    title: 'HTML Semantic Tags',
    slug: 'html-semantic-tags',
    category: 'html',
    summary: 'Use meaningful tags like header, nav, main, article, and footer to structure pages.',
    content:
      'Semantic HTML elements clearly describe their meaning to both the browser and the developer. Instead of wrapping everything in generic div tags, semantic tags improve accessibility, SEO, and code readability.',
    syntax: '<header>\n  <nav>...</nav>\n</header>\n<main>\n  <article>...</article>\n</main>\n<footer>...</footer>',
    examples: [
      {
        title: 'Basic Page Layout',
        code: '<header>\n  <h1>DevGuide</h1>\n</header>\n<main>\n  <article>\n    <h2>Welcome</h2>\n    <p>Learn web development step by step.</p>\n  </article>\n</main>',
        output: 'Creates a structured page with distinct header, main, and article landmarks.',
      },
    ],
    commonMistakes: [
      'Using multiple <main> elements on the same page.',
      'Using <section> as a styling wrapper instead of a <div>.',
    ],
    tags: ['html', 'semantic', 'accessibility', 'seo'],
    relatedTopics: ['html-forms', 'css-flexbox'],
  },
  {
    title: 'CSS Flexbox',
    slug: 'css-flexbox',
    category: 'css',
    summary: 'Arrange and align items in one-dimensional rows or columns with Flexbox.',
    content:
      'Flexbox is a layout model designed for laying out items along a single axis, either horizontally or vertically. Set display: flex on a parent container to control spacing, alignment, and wrapping of its direct children.',
    syntax: '.container {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 16px;\n}',
    examples: [
      {
        title: 'Centered Navigation Bar',
        code: '.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  padding: 12px 24px;\n}',
        output: 'Places the logo on the left and nav links on the right, vertically centered.',
      },
    ],
    commonMistakes: [
      'Applying justify-content or align-items to child items instead of the flex container.',
      'Forgetting flex-wrap: wrap when items need to wrap on smaller screens.',
    ],
    tags: ['css', 'flexbox', 'layout', 'responsive'],
    relatedTopics: ['css-grid', 'html-semantic-tags'],
  },
  {
    title: 'CSS Grid',
    slug: 'css-grid',
    category: 'css',
    summary: 'Build two-dimensional layouts with rows and columns using CSS Grid.',
    content:
      'CSS Grid lets you divide a page or component into rows and columns at the same time. Use grid-template-columns with the fr unit and repeat() to create clean, responsive card grids.',
    syntax: '.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 20px;\n}',
    examples: [
      {
        title: 'Responsive Card Grid',
        code: '.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}',
        output: 'Automatically fits as many 220px+ cards per row as the screen width allows.',
      },
    ],
    commonMistakes: [
      'Confusing gap with margin and adding both, causing uneven spacing.',
      'Using fixed pixel column widths that overflow on mobile screens.',
    ],
    tags: ['css', 'grid', 'layout', 'responsive'],
    relatedTopics: ['css-flexbox'],
  },
  {
    title: 'JS Array.map()',
    slug: 'js-array-map',
    category: 'javascript',
    summary: 'Transform every element in an array and return a brand new array.',
    content:
      'Array.prototype.map() runs a callback function on each item in an array and collects the returned values into a new array of the same length. It does not modify the original array.',
    syntax: 'const newArray = originalArray.map(function (item, index) {\n  return transformedItem;\n});',
    examples: [
      {
        title: 'Doubling Numbers',
        code: 'const numbers = [1, 2, 3, 4];\nconst doubled = numbers.map(function (num) {\n  return num * 2;\n});\nconsole.log(doubled);',
        output: '[2, 4, 6, 8]',
      },
      {
        title: 'Extracting Property Names',
        code: 'const users = [{ name: "Ada" }, { name: "Linus" }];\nconst names = users.map(function (user) {\n  return user.name;\n});\nconsole.log(names);',
        output: '["Ada", "Linus"]',
      },
    ],
    commonMistakes: [
      'Forgetting the return keyword inside the callback function, resulting in [undefined, ...].',
      'Using map() when you only want side effects instead of a new array (use forEach or for..of instead).',
    ],
    tags: ['javascript', 'arrays', 'map', 'functional'],
    relatedTopics: ['js-promises', 'react-usestate'],
  },
  {
    title: 'JS Promises',
    slug: 'js-promises',
    category: 'javascript',
    summary: 'Handle asynchronous operations cleanly with Promises and async/await.',
    content:
      'A Promise represents a value that may be available now, in the future, or never. It has three states: pending, fulfilled, or rejected. Modern JavaScript uses async/await with try/catch to work with Promises in a readable way.',
    syntax: 'async function fetchData() {\n  try {\n    const result = await someAsyncCall();\n    console.log(result);\n  } catch (error) {\n    console.error(error);\n  }\n}',
    examples: [
      {
        title: 'Creating and Awaiting a Promise',
        code: 'function waitOneSecond() {\n  return new Promise(function (resolve) {\n    setTimeout(function () {\n      resolve("Done!");\n    }, 1000);\n  });\n}\n\nasync function run() {\n  const message = await waitOneSecond();\n  console.log(message);\n}\nrun();',
        output: 'Logs "Done!" after 1 second.',
      },
    ],
    commonMistakes: [
      'Forgetting the await keyword and getting a Promise object instead of the resolved value.',
      'Not wrapping await calls in try/catch to handle rejected promises.',
    ],
    tags: ['javascript', 'promises', 'async', 'await'],
    relatedTopics: ['js-array-map', 'react-useeffect'],
  },
  {
    title: 'React useState',
    slug: 'react-usestate',
    category: 'react',
    summary: 'Add and update local state inside React function components.',
    content:
      'useState returns a pair: the current state value and a setter function to update it. Calling the setter function schedules a re-render of the component with the new value.',
    syntax: 'const [value, setValue] = useState(initialValue);',
    examples: [
      {
        title: 'Simple Counter',
        code: 'import { useState } from "react";\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      Count: {count}\n    </button>\n  );\n}',
        output: 'Displays a button starting at Count: 0 that increments on each click.',
      },
    ],
    commonMistakes: [
      'Mutating state directly (like items.push(x)) instead of creating a new array or object.',
      'Expecting the state variable to update immediately on the line right after calling setState.',
    ],
    tags: ['react', 'hooks', 'usestate', 'state'],
    relatedTopics: ['react-useeffect', 'js-array-map'],
  },
  {
    title: 'React useEffect',
    slug: 'react-useeffect',
    category: 'react',
    summary: 'Run side effects like fetching data or updating the document title after render.',
    content:
      'useEffect lets you synchronize a component with external systems such as APIs or timers. The dependency array controls when the effect runs: [] runs once on mount, while [id] runs whenever id changes.',
    syntax: 'useEffect(function () {\n  // side effect here\n}, [dependencies]);',
    examples: [
      {
        title: 'Fetch Data on Mount',
        code: 'import { useState, useEffect } from "react";\n\nfunction UserGreeting() {\n  const [title, setTitle] = useState("Loading...");\n\n  useEffect(function () {\n    document.title = "DevGuide";\n    setTitle("Welcome to DevGuide");\n  }, []);\n\n  return <h1>{title}</h1>;\n}',
        output: 'Updates the browser tab title and renders "Welcome to DevGuide".',
      },
    ],
    commonMistakes: [
      'Omitting the dependency array completely, causing the effect to run on every render.',
      'Making the useEffect callback itself async instead of defining an async function inside it.',
    ],
    tags: ['react', 'hooks', 'useeffect', 'lifecycle'],
    relatedTopics: ['react-usestate', 'js-promises'],
  },
  {
    title: 'Express Routing',
    slug: 'express-routing',
    category: 'nodejs',
    summary: 'Define URL endpoints and HTTP methods in a Node.js Express server.',
    content:
      'Routing determines how an Express application responds to client requests for a specific URL path and HTTP method such as GET, POST, PUT, or DELETE. Route parameters like :id let you capture dynamic values from the URL.',
    syntax: 'app.get("/api/items/:id", function (req, res) {\n  res.json({ id: req.params.id });\n});',
    examples: [
      {
        title: 'GET and POST Routes',
        code: 'const express = require("express");\nconst app = express();\napp.use(express.json());\n\napp.get("/api/hello", function (req, res) {\n  res.json({ message: "Hello from Express" });\n});',
        output: 'GET /api/hello returns {"message": "Hello from Express"}.',
      },
    ],
    commonMistakes: [
      'Forgetting app.use(express.json()) and seeing req.body as undefined.',
      'Sending two responses in the same route handler without returning early.',
    ],
    tags: ['nodejs', 'express', 'routing', 'api'],
    relatedTopics: ['nodejs-file-system', 'mongodb-find-queries'],
  },
  {
    title: 'Node.js File System',
    slug: 'nodejs-file-system',
    category: 'nodejs',
    summary: 'Read and write files on the server using the built-in fs module.',
    content:
      'Node.js includes the fs/promises module for reading, writing, and deleting files asynchronously without blocking the event loop. Always specify utf8 encoding when reading text files so you get a string instead of a Buffer.',
    syntax: 'const fs = require("fs/promises");\nconst text = await fs.readFile("notes.txt", "utf8");',
    examples: [
      {
        title: 'Write and Read a Text File',
        code: 'const fs = require("fs/promises");\n\nasync function run() {\n  await fs.writeFile("hello.txt", "Hello Node.js");\n  const data = await fs.readFile("hello.txt", "utf8");\n  console.log(data);\n}\nrun();',
        output: 'Creates hello.txt and logs "Hello Node.js".',
      },
    ],
    commonMistakes: [
      'Forgetting "utf8" when calling readFile and printing a raw Buffer.',
      'Using synchronous methods like readFileSync inside high-traffic request handlers.',
    ],
    tags: ['nodejs', 'fs', 'files', 'backend'],
    relatedTopics: ['express-routing', 'js-promises'],
  },
  {
    title: 'MongoDB Find Queries',
    slug: 'mongodb-find-queries',
    category: 'mongodb',
    summary: 'Retrieve documents from a MongoDB collection using filter conditions.',
    content:
      'In MongoDB and Mongoose, find() returns an array of documents matching a filter object, while findOne() returns the first matching document. You can combine operators like $gt, $lt, and $in to filter precisely.',
    syntax: 'const docs = await Doc.find({ category: "javascript" }).sort({ title: 1 });',
    examples: [
      {
        title: 'Find Docs by Category',
        code: 'const reactDocs = await Doc.find({ category: "react" });\nconsole.log(reactDocs.length);',
        output: 'Returns all documents where category equals "react".',
      },
    ],
    commonMistakes: [
      'Expecting find() to return null when nothing matches; it returns an empty array [].',
      'Forgetting await when calling Mongoose query methods.',
    ],
    tags: ['mongodb', 'mongoose', 'queries', 'database'],
    relatedTopics: ['mongodb-aggregation-basics', 'express-routing'],
  },
  {
    title: 'MongoDB Aggregation Basics',
    slug: 'mongodb-aggregation-basics',
    category: 'mongodb',
    summary: 'Process and summarize MongoDB documents in stages using an aggregation pipeline.',
    content:
      'The aggregation pipeline passes documents through a sequence of stages like $match, $group, and $sort. Each stage transforms the data and passes the result to the next stage.',
    syntax: 'const stats = await Doc.aggregate([\n  { $group: { _id: "$category", total: { $sum: 1 } } },\n  { $sort: { total: -1 } }\n]);',
    examples: [
      {
        title: 'Count Docs Per Category',
        code: 'const counts = await Doc.aggregate([\n  { $group: { _id: "$category", count: { $sum: 1 } } }\n]);\nconsole.log(counts);',
        output: '[{ _id: "html", count: 2 }, { _id: "css", count: 2 }, ...]',
      },
    ],
    commonMistakes: [
      'Forgetting the $ prefix on field names inside $group expressions (e.g., "$category").',
      'Putting $match after $group when you could filter earlier for better performance.',
    ],
    tags: ['mongodb', 'aggregation', 'pipeline', 'analytics'],
    relatedTopics: ['mongodb-find-queries'],
  },
];

// Connect to MongoDB, clear existing docs, and insert the 12 sample docs
async function seedDatabase() {
  try {
    await connectDB();

    await Doc.deleteMany({});
    console.log('Cleared existing docs');

    const inserted = await Doc.insertMany(sampleDocs);
    console.log('Inserted ' + inserted.length + ' docs');

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();

