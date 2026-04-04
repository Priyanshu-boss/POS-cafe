const fs = require('fs');
const path = require('path');
const https = require('https');

const dir = path.join(__dirname, '../client/public/images');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

const items = [
    { file: "espresso.jpg", prompt: "High Quality Food Photography of delicious Espresso coffee in black cup" },
    { file: "cappuccino.jpg", prompt: "High Quality Food Photography of delicious Cappuccino with foam art" },
    { file: "masala_chai.jpg", prompt: "High Quality Food Photography of delicious Indian Masala Chai tea in glass cup" },
    { file: "cold_coffee.jpg", prompt: "High Quality Food Photography of delicious Cold Coffee with ice and straw" },
    { file: "hot_chocolate.jpg", prompt: "High Quality Food Photography of delicious Hot Chocolate with marshmallows" },
    { file: "veg_sandwich.jpg", prompt: "High Quality Food Photography of delicious Grilled Veg Sandwich slice" },
    { file: "veg_burger.jpg", prompt: "High Quality Food Photography of delicious Vegetarian Burger with lettuce and cheese" },
    { file: "french_fries.jpg", prompt: "High Quality Food Photography of delicious Crispy French Fries in bowl" },
    { file: "margherita_pizza.jpg", prompt: "High Quality Food Photography of delicious Classic Margherita Pizza slice" },
    { file: "pancakes.jpg", prompt: "High Quality Food Photography of delicious Pancakes layered with syrup and berries" },
    { file: "samosa.jpg", prompt: "High Quality Food Photography of delicious Indian Samosa crispy pastry on plate" },
    { file: "chole_bhature.jpg", prompt: "High Quality Food Photography of delicious Chole Bhature Indian dish spicy" },
    { file: "paneer_tikka.jpg", prompt: "High Quality Food Photography of delicious Paneer Tikka roasted skewers Indian style" },
    { file: "butter_chicken.jpg", prompt: "High Quality Food Photography of delicious Butter Chicken rich curry in bowl" },
    { file: "chicken_biryani.jpg", prompt: "High Quality Food Photography of delicious Chicken Biryani rice dish with egg" },
    { file: "paneer_butter_masala.jpg", prompt: "High Quality Food Photography of delicious Paneer Butter Masala rich red curry" },
    { file: "chicken_tikka_masala.jpg", prompt: "High Quality Food Photography of delicious Chicken Tikka Masala restaurant style" },
    { file: "dal_makhani.jpg", prompt: "High Quality Food Photography of delicious Creamy Dal Makhani in copper bowl" },
    { file: "garlic_naan.jpg", prompt: "High Quality Food Photography of delicious Garlic Naan bread fresh from tandoor" },
    { file: "tandoori_roti.jpg", prompt: "High Quality Food Photography of delicious Tandoori Roti flatbread crispy" },
    { file: "gulab_jamun.jpg", prompt: "High Quality Food Photography of delicious Gulab Jamun indian sweet dessert bowl" },
    { file: "rasmalai.jpg", prompt: "High Quality Food Photography of delicious Rasmalai indian milky sweet dessert" },
    { file: "pani_puri.jpg", prompt: "High Quality Food Photography of delicious Pani Puri street food india crispy" },
    { file: "pav_bhaji.jpg", prompt: "High Quality Food Photography of delicious Pav Bhaji maska butter fast food india" },
    { file: "masala_dosa.jpg", prompt: "High Quality Food Photography of delicious Masala Dosa with sambar and chutney" }
];

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    let responded = false;
    const req = https.get(url + "&seed=" + Math.random(), (response) => {
      // Handle redirects if needed, but pollinations directly serves image
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
         return download(response.headers.location, dest).then(resolve).catch(reject);
      }
      if (response.statusCode !== 200) {
         return reject(new Error(`Status Code: ${response.statusCode}`));
      }
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      if (!responded) fs.unlink(dest, () => {});
      reject(err);
    });
    
    req.setTimeout(30000, () => {
        req.destroy();
        reject(new Error('Timeout'));
    });
  });
};

async function run() {
    console.log("Starting downloads with retry and delay...");
    for (let item of items) {
        if (fs.existsSync(path.join(dir, item.file)) && fs.statSync(path.join(dir, item.file)).size > 1000) {
            console.log(`Skipping ${item.prompt}, already downloaded.`);
            continue;
        }
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(item.prompt)}?width=400&height=400&nologo=true`;
        const dest = path.join(dir, item.file);
        console.log(`Downloading ${item.prompt}...`);
        let success = false;
        while (!success) {
            try {
                await download(url, dest);
                console.log(`Saved to ${dest}`);
                success = true;
            } catch (e) {
                console.error(`Failed (status ${e.message}). Retrying in 5 seconds...`);
                await new Promise(r => setTimeout(r, 5000));
            }
        }
        await new Promise(r => setTimeout(r, 2000)); // wait 2s between successful downloads
    }
    console.log("All downloading complete. You can shut me down.");
}
run();
