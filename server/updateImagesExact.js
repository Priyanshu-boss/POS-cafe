const axios = require('axios');

async function fixImages() {
  try {
    const res = await axios.get('http://localhost:5000/api/products');
    const products = res.data;
    let count = 0;
    
    for (const p of products) {
      if (p.name) {
        const exactNameImage = '/images/' + p.name.toLowerCase().replace(/\s+/g, '_') + '.jpg';
        await axios.put(`http://localhost:5000/api/products/${p._id}`, { image: exactNameImage });
        count++;
        console.log(`Updated ${p.name} with image: ${exactNameImage}`);
      }
    }
    console.log(`Fixed ${count} items.`);
  } catch (err) {
    console.error(err);
  }
}

fixImages();
