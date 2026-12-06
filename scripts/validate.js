'use strict';
const fs = require('node:fs');
const {validate} = require('./model.js');
const path = require('node:path');
const data = JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname, '../data/scouting.json'), 'utf8'));
const schema = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/scouting.schema.json'), 'utf8'));
validate(data, schema);
console.log(`Valid v${data.schemaVersion}: ${data.events.length} events, ${data.rows.length} entries, ${data.schools.length} programs`);
