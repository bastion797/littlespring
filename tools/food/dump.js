// Print the food lists as JSON for tools/food/dedupe.py: node tools/food/dump.js > /tmp/foods.json
global.window={};const R=require('path').resolve(__dirname,'../../data');
for(const f of ['foods','ingredients','dishes','brands'])require(R+'/'+f+'.js');
process.stdout.write(JSON.stringify({base:window.THRIVE_FOODS,ing:window.THRIVE_FOODS2,dish:window.THRIVE_FOODS3,brand:window.THRIVE_FOODS4}));
