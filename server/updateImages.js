const axios = require('axios');

async function fixImages() {
  try {
    const res = await axios.get('http://localhost:5000/api/products');
    const products = res.data;
    const foodImages = [
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80', // Burger
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80', // Pizza
      'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80', // Fries
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80', // Burger 2
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=80', // Pizza 2
    ];
    let count = 0;
    
    for (const p of products) {
      if (!p.image || p.image.includes('placeholder')) {
        const randomImg = foodImages[Math.floor(Math.random() * foodImages.length)];
        await axios.put(`http://localhost:5000/api/products/${p._id}`, { image: randomImg });
        count++;
        console.log(`Updated ${p.name} with new image.`);
      }
    }
    console.log(`Fixed ${count} items.`);
  } catch (err) {
    console.error(err);
  }
}

fixImages();
