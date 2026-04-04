const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find({ active: true });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.seedProducts = async (req, res) => {
  try {
    const exactItems = [
      { n: "Butter Chicken", c: "Main Course", p: 14.99, image: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Chicken_makhani.jpg" },
      { n: "Garlic Naan", c: "Main Course", p: 3.99, image: "https://upload.wikimedia.org/wikipedia/commons/5/5c/Garlic_Naan_%282%29.jpg" },
      { n: "Paneer Tikka", c: "Snacks", p: 10.99, image: "https://upload.wikimedia.org/wikipedia/commons/2/23/Paneer_Tikka.jpg" },
      { n: "Masala Dosa", c: "Main Course", p: 9.99, image: "https://upload.wikimedia.org/wikipedia/commons/9/9f/Dosa_at_Sri_Ganesh_Bhavan.jpg" },
      { n: "Chole Bhature", c: "Main Course", p: 11.99, image: "https://upload.wikimedia.org/wikipedia/commons/9/91/Chole_Bhature.jpg" },
      { n: "Gulab Jamun", c: "Snacks", p: 5.99, image: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Gulab_jamun_%28Dessert%29.jpg" },
      { n: "Mango Lassi", c: "Beverages", p: 4.99, image: "https://upload.wikimedia.org/wikipedia/commons/8/87/Mango_Lassi.jpg" },
      { n: "Mutton Biryani", c: "Main Course", p: 16.99, image: "https://upload.wikimedia.org/wikipedia/commons/c/cc/Biryani_of_Lahore.jpg" },
      { n: "Samosa", c: "Snacks", p: 2.99, image: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Samosachutney.jpg" },
      { n: "Tandoori Chicken", c: "Main Course", p: 15.99, image: "https://upload.wikimedia.org/wikipedia/commons/5/53/Tandoori_chicken_from_Delhi.jpg" },
      { n: "Palak Paneer", c: "Main Course", p: 12.99, image: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Palak_Paneer.jpg" },
      { n: "Aloo Gobi", c: "Main Course", p: 10.99, image: "https://upload.wikimedia.org/wikipedia/commons/d/d4/Aloo_Gobi.jpg" },
      { n: "Rogan Josh", c: "Main Course", p: 17.99, image: "https://upload.wikimedia.org/wikipedia/commons/0/00/Rogan_Josh.jpg" },
      { n: "Masala Chai", c: "Beverages", p: 2.99, image: "https://upload.wikimedia.org/wikipedia/commons/b/b3/Masala_Chai.JPG" },
      { n: "Vegetable Pakora", c: "Snacks", p: 6.99, image: "https://upload.wikimedia.org/wikipedia/commons/a/aa/Mixed_vegetable_pakoras.jpg" },
      { n: "Dal Makhani", c: "Main Course", p: 11.99, image: "https://upload.wikimedia.org/wikipedia/commons/4/44/Dal_Makhani.jpg" },
      { n: "Pani Puri", c: "Snacks", p: 5.99, image: "https://upload.wikimedia.org/wikipedia/commons/a/ad/Pani_Puri.jpg" },
      { n: "Pav Bhaji", c: "Snacks", p: 8.99, image: "https://upload.wikimedia.org/wikipedia/commons/8/87/Pav_Bhaji.jpg" },
      { n: "Poolav", c: "Main Course", p: 8.99, image: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Veg_Pulao_-_Indian_food.jpg" },
      { n: "Jeera Rice", c: "Main Course", p: 4.99, image: "https://upload.wikimedia.org/wikipedia/commons/1/1a/Jeera_Rice.jpg" },
      { n: "Filtered Coffee", c: "Beverages", p: 3.50, image: "https://upload.wikimedia.org/wikipedia/commons/4/44/Indian_Filter_Coffee.jpg" },
      { n: "Bhindi Masala", c: "Main Course", p: 10.50, image: "https://upload.wikimedia.org/wikipedia/commons/f/f9/Bhindi_Masala.jpg" },
      { n: "Kadhai Paneer", c: "Main Course", p: 13.99, image: "https://upload.wikimedia.org/wikipedia/commons/c/c3/Kadai_Paneer.jpg" },
      { n: "Gajar Halwa", c: "Snacks", p: 6.50, image: "https://upload.wikimedia.org/wikipedia/commons/0/07/Gajar_Halwa.jpg" },
      { n: "Chicken Tikka Masala", c: "Main Course", p: 15.99, image: "https://upload.wikimedia.org/wikipedia/commons/c/c8/Chicken_Tikka_Masala_Curry.png" }
    ];

    const dummyProducts = exactItems.map(item => ({
        name: item.n,
        category: item.c,
        price: item.p,
        image: item.image,
        estimatedPrepTime: Math.floor(Math.random() * 20) + 15
    }));

    await Product.deleteMany({}); // clear existing dummy items to fit new ones nicely
    await Product.insertMany(dummyProducts);
    res.status(201).json({ message: '25 Perfect Indian food products seeded successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
