const mongoose = require('mongoose');
const Product = require('./models/Product');

mongoose.connect('mongodb://127.0.0.1:27017/odoopos');

const snacksImages = [
  "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80",
  "https://images.unsplash.com/photo-1541529086526-db283c563270?w=600&q=80",
  "https://images.unsplash.com/photo-1502444330042-d1a1ddf9bb5b?w=600&q=80"
];

const beveragesImages = [
  "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80",
  "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80",
  "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80"
];

const mainImages = [
  "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80",
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80",
  "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80"
];

const run = async () => {
  const products = await Product.find({});
  for (const p of products) {
    let imgList = mainImages;
    if (p.category === 'Snacks') imgList = snacksImages;
    if (p.category === 'Beverages') imgList = beveragesImages;
    
    p.image = imgList[Math.floor(Math.random() * imgList.length)];
    await p.save();
  }
  console.log("Images updated!");
  process.exit(0);
};

run();
