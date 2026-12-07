'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {validate}=require('./districts.js');
try{
  const data=validate(JSON.parse(fs.readFileSync(process.argv[2]||path.join(__dirname,'../data/district-results-2026-2027.json'),'utf8')));
  console.log(`Valid districts v${data.version}: ${data.rows.length} observations, ${data.inventories.length} source inventories, all 12 districts documented`);
}catch(error){
  console.error(error.message);
  process.exitCode=1;
}
