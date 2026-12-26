// node tools/build-rooms.js → server/rooms.json: какие комнаты бывают (города и земли — из app/js/places/index.js)
const fs = require('fs'), path = require('path'); global.window = {};
require('../app/js/places/index.js');
const C = window.PLACES.cities.map(c => c.id), L = Object.keys(window.PLACES.lands), T = ['health', 'leisure', 'auto', 'docs', 'housing', 'work', 'talk'];
if (!C.includes('trier')) C.push('trier');
const r = [...C.map(c => 'city_' + c), ...L.map(l => 'land_' + l), ...L.map(l => 'flea_' + l), ...C.map(c => 'free_' + c), ...T.map(t => 'topic_' + t)];
fs.writeFileSync(path.join(__dirname, '../server/rooms.json'), JSON.stringify(r) + '\n'); console.log('комнат', r.length);
