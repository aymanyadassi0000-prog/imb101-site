const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());
app.use(express.static('public'));

// Modules data
let modules = {
  1: "Module 1",
  2: "Module 2"
};

// Simple user roles based on code
const users = {
  "000": "teacher",
  "101": "student"
};

// Login endpoint
app.post('/login', (req, res) => {
  const { code } = req.body;
  if (users[code]) {
    res.json({ success: true, role: users[code] });
  } else {
    res.json({ success: false, message: "Invalid IMB code" });
  }
});

// Get modules with names
app.get('/modules', (req, res) => {
  res.json(modules);
});

// Update module name (teacher only)
app.post('/modules/update', (req, res) => {
  const { id, name } = req.body;
  if (!id || !name) return res.status(400).send('Invalid data');
  modules[id] = name;
  res.send('Module name updated');
});

// List files for a module
app.get('/files/:moduleId', (req, res) => {
  const moduleId = req.params.moduleId;
  const dir = path.join(__dirname, 'uploads', moduleId);
  if (!fs.existsSync(dir)) return res.json([]);

  const files = fs.readdirSync(dir);
  res.json(files);
});

// Upload file for a module (teacher only)
app.post('/upload', (req, res) => {
  if (!req.files || !req.body.module) return res.status(400).send('No files or module specified');

  const moduleId = req.body.module;
  const file = req.files.file;

  const uploadPath = path.join(__dirname, 'uploads', moduleId);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  file.mv(path.join(uploadPath, file.name), (err) => {
    if (err) return res.status(500).send(err);
    res.send('File uploaded!');
  });
});

// Download file
app.get('/download/:moduleId/:fileName', (req, res) => {
  const { moduleId, fileName } = req.params;
  const filePath = path.join(__dirname, 'uploads', moduleId, fileName);
  if (!fs.existsSync(filePath)) return res.status(404).send('File not found');
  res.download(filePath);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
// Add new module (teacher only)
app.post('/modules/add', (req, res) => {
  const { name } = req.body;
  if (!name || name.trim() === '') return res.status(400).send('Module name required');

  // Find the next available numeric id
  const ids = Object.keys(modules).map(Number);
  const newId = ids.length > 0 ? Math.max(...ids) + 1 : 1;

  modules[newId] = name.trim();
  res.json({ success: true, id: newId, name: modules[newId] });
});

