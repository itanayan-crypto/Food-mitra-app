import { Restaurant } from "./types";

export const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    id: "pizza-house",
    name: "Pizza House",
    cuisine: "Pizza • Italian • Fast Food",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=60",
    rating: 4.8,
    deliveryTime: 30,
    priceForTwo: 250,
    discount: "50% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "ph-margherita",
        name: "Margherita Pizza",
        description:
          "Classic delight with 100% real mozzarella cheese, fresh basil leaves, and homemade san marzano marinara sauce.",
        price: 199,
        category: "Pizza",
        image:
          "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&auto=format&fit=crop&q=60",
        calories: 280,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "ph-farmhouse",
        name: "Farmhouse Pizza",
        description:
          "Delightful combination of fresh capsicum, crunchy onion, juicy tomatoes, tender sweet corn, and double mozzarella.",
        price: 299,
        category: "Pizza",
        image:
          "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&auto=format&fit=crop&q=60",
        calories: 320,
        rating: 4.7,
        isVeg: true,
      },
      {
        id: "ph-pepperoni",
        name: "Spicy Pepperoni Pizza",
        description:
          "Rich tomato sauce base loaded with spicy sliced pepperoni sausage, red jalapeños, and extra gooey mozzarella.",
        price: 399,
        category: "Pizza",
        image:
          "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&auto=format&fit=crop&q=60",
        calories: 390,
        rating: 4.9,
        isVeg: false,
      },
      {
        id: "ph-paneer-tikka-pizza",
        name: "Paneer Tikka Supreme Pizza",
        description:
          "Spicy tandoori paneer cubes, capsicum, red paprika, and coriander drizzled with mint mayo over golden crust.",
        price: 349,
        category: "Pizza",
        image:
          "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=60",
        calories: 350,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "ph-bbq-chicken-pizza",
        name: "BBQ Chicken Feast Pizza",
        description:
          "Tender grilled chicken chunks tossed in hickory BBQ sauce, red onions, smoked cheese, and fresh oregano.",
        price: 429,
        category: "Pizza",
        image:
          "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=60",
        calories: 410,
        rating: 4.9,
        isVeg: false,
      },
      {
        id: "ph-garlic-bread",
        name: "Garlic Breadsticks",
        description:
          "Baked to perfection with garlic butter, sprinkled with Italian herbs, and served with dynamic liquid cheese dip.",
        price: 129,
        category: "Snacks",
        image:
          "https://images.unsplash.com/photo-1544982503-9f984c14501a?w=400&auto=format&fit=crop&q=60",
        calories: 150,
        rating: 4.6,
        isVeg: true,
      },
    ],
  },
  {
    id: "burger-point",
    name: "Burger Point",
    cuisine: "Burgers • American",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=60",
    rating: 4.6,
    deliveryTime: 25,
    priceForTwo: 180,
    discount: "40% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "bp-crispy-veg",
        name: "Crispy Veg Burger",
        description:
          "Spicy mashed potato-veggie patty coated in golden breadcrumbs, layered with crisp lettuce, sliced tomato, and creamy mayo.",
        price: 119,
        category: "Burger",
        image:
          "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&auto=format&fit=crop&q=60",
        calories: 340,
        rating: 4.5,
        isVeg: true,
      },
      {
        id: "bp-chicken-cheese",
        name: "Double Cheese Chicken Burger",
        description:
          "Juicy chargrilled chicken breast patty topped with double slices of molten cheddar, sweet pickles, and dynamic burger sauce.",
        price: 189,
        category: "Burger",
        image:
          "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&auto=format&fit=crop&q=60",
        calories: 450,
        rating: 4.7,
        isVeg: false,
      },
      {
        id: "bp-bacon-beast",
        name: "BBQ Bacon Beast Burger",
        description:
          "Smoky beef patty loaded with crispy smoked bacon, onion rings, melted provolone, and bold hickory BBQ glaze.",
        price: 249,
        category: "Burger",
        image:
          "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&auto=format&fit=crop&q=60",
        calories: 580,
        rating: 4.8,
        isVeg: false,
      },
      {
        id: "bp-spicy-jalapeno-burger",
        name: "Spicy Jalapeño Paneer Burger",
        description:
          "Crunchy paneer slab infused with peri-peri spices, pickled jalapenos, chipotle mayo, and shredded iceberg lettuce.",
        price: 169,
        category: "Burger",
        image:
          "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400&auto=format&fit=crop&q=60",
        calories: 390,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "bp-fiery-zinger",
        name: "Fiery Crispy Zinger Burger",
        description:
          "Extra crispy spiced fried chicken thigh patty topped with ghost pepper sauce and garlic aioli in toasted sesame bun.",
        price: 219,
        category: "Burger",
        image:
          "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=400&auto=format&fit=crop&q=60",
        calories: 520,
        rating: 4.9,
        isVeg: false,
      },
      {
        id: "bp-fries",
        name: "Peri Peri French Fries",
        description:
          "Golden-brown skin-on potatoes, fried to a crisp, and seasoned with a bold and spicy African peri-peri herb blend.",
        price: 99,
        category: "Snacks",
        image:
          "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=60",
        calories: 220,
        rating: 4.6,
        isVeg: true,
      },
    ],
  },
  {
    id: "biryani-king",
    name: "Biryani King",
    cuisine: "Biryani • Mughlai",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=60",
    rating: 4.9,
    deliveryTime: 20,
    priceForTwo: 300,
    discount: "30% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "bk-paneer",
        name: "Royal Paneer Tikka Biryani",
        description:
          "Saffron-infused long grain basmati rice slow-cooked with tandoori paneer cubes in aromatic cardamom and mace spices.",
        price: 249,
        category: "Biryani",
        image:
          "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400&auto=format&fit=crop&q=60",
        calories: 410,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "bk-chicken",
        name: "Hyderabadi Dum Chicken Biryani",
        description:
          "Epic slow-cooked layers of basmati rice and marinated chicken, cooked in clay handi with clarified butter and fresh mint.",
        price: 299,
        category: "Biryani",
        image:
          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop&q=60",
        calories: 490,
        rating: 4.9,
        isVeg: false,
      },
      {
        id: "bk-mutton",
        name: "Lucknowi Mutton Biryani",
        description:
          "Tender baby lamb slow-cooked (Awadhi style) in a fragrant yellow rice with cardamom, rose water, and kewra essence.",
        price: 399,
        category: "Biryani",
        image:
          "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400&auto=format&fit=crop&q=60",
        calories: 550,
        rating: 4.9,
        isVeg: false,
      },
      {
        id: "bk-veg-handi",
        name: "Veg Dum Handi Biryani",
        description:
          "Assorted seasonal vegetables and cottage cheese layered with spiced basmati rice, fried onions, and kewra water.",
        price: 219,
        category: "Biryani",
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
        calories: 360,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "bk-egg-biryani",
        name: "Special Egg Dum Biryani",
        description:
          "Hard-boiled roasted masala eggs cooked with aromatic spiced basmati rice and served with cooling cucumber raita.",
        price: 199,
        category: "Biryani",
        image:
          "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400&auto=format&fit=crop&q=60",
        calories: 420,
        rating: 4.7,
        isVeg: false,
      },
      {
        id: "bk-naan",
        name: "Garlic Butter Naan",
        description:
          "Tandoor-baked flatbread glazed with robust minced garlic flakes, salted country butter, and fresh coriander leaves.",
        price: 59,
        category: "North Indian",
        image:
          "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&auto=format&fit=crop&q=60",
        calories: 120,
        rating: 4.7,
        isVeg: true,
      },
    ],
  },
  {
    id: "wow-momos",
    name: "Wow Momos & Wok Express",
    cuisine: "Momos • Chinese • Asian",
    image:
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=60",
    rating: 4.5,
    deliveryTime: 35,
    priceForTwo: 220,
    discount: "20% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "wm-veg",
        name: "Steam Veg Himalayan Momos",
        description:
          "Authentic dumplings stuffed with finely minced mountain cabbage, carrots, onion, ginger, and organic Himalayan herbs.",
        price: 119,
        category: "Chinese",
        image:
          "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&auto=format&fit=crop&q=60",
        calories: 180,
        rating: 4.5,
        isVeg: true,
      },
      {
        id: "wm-cheese-corn",
        name: "Fried Cheese & Corn Momos",
        description:
          "Crispy deep-fried pockets bursting with hot golden sweetcorn kernels and stringy mozzarella cheese.",
        price: 149,
        category: "Chinese",
        image:
          "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&auto=format&fit=crop&q=60",
        calories: 240,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "wm-spicy-chicken",
        name: "Szechuan Spicy Chicken Momos",
        description:
          "Fiery dumplings filled with spicy ground chicken and seasoned with authentic Szechuan peppercorns and chili oil.",
        price: 179,
        category: "Chinese",
        image:
          "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=400&auto=format&fit=crop&q=60",
        calories: 290,
        rating: 4.7,
        isVeg: false,
      },
      {
        id: "wm-hakka-noodles",
        name: "Desi Veg Hakka Noodles",
        description:
          "Wok-tossed thin noodles with shredded crunchy vegetables, soy sauce, white pepper, and green chilies.",
        price: 159,
        category: "Chinese",
        image:
          "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&auto=format&fit=crop&q=60",
        calories: 380,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "wm-chilli-paneer",
        name: "Chilli Paneer Gravy",
        description:
          "Golden paneer cubes tossed in spicy soy-garlic sauce with diced bell peppers, onions, and spring greens.",
        price: 219,
        category: "Chinese",
        image:
          "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&auto=format&fit=crop&q=60",
        calories: 420,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "wm-spring-rolls",
        name: "Crispy Veg Spring Rolls",
        description:
          "Golden fried crispy rolls loaded with glass noodles, cabbage, and shredded carrots served with hot garlic dip.",
        price: 129,
        category: "Chinese",
        image:
          "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=60",
        calories: 210,
        rating: 4.5,
        isVeg: true,
      },
    ],
  },
  {
    id: "food-cafe",
    name: "Food Cafe & Beverage Hub",
    cuisine: "Cafe • Continental • Drinks",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=60",
    rating: 4.7,
    deliveryTime: 28,
    priceForTwo: 260,
    discount: "15% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "fc-pasta",
        name: "Alfredo White Sauce Pasta",
        description:
          "Penne pasta tossed in rich, velvety parmesan and fresh cream Alfredo sauce, topped with garlic mushrooms.",
        price: 219,
        category: "Snacks",
        image:
          "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=400&auto=format&fit=crop&q=60",
        calories: 360,
        rating: 4.7,
        isVeg: true,
      },
      {
        id: "fc-avocado",
        name: "Smashed Avocado Toast",
        description:
          "Toasted organic sourdough topped with seasoned smashed Haas avocado, cherry tomatoes, and microgreens.",
        price: 189,
        category: "Healthy",
        image:
          "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=400&auto=format&fit=crop&q=60",
        calories: 190,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "fc-coffee",
        name: "Classic Cold Coffee",
        description:
          "Double shot of Arabica espresso blended with chilled creamy organic milk and homemade vanilla ice cream.",
        price: 129,
        category: "Drinks",
        image:
          "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&auto=format&fit=crop&q=60",
        calories: 140,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "fc-mango-lassi",
        name: "Alphonso Mango Lassi",
        description:
          "Thick, creamy churned yogurt drink sweetened with natural Alphonso mango pulp and garnished with pistachio flakes.",
        price: 99,
        category: "Drinks",
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&auto=format&fit=crop&q=60",
        calories: 180,
        rating: 4.9,
        isVeg: true,
      },
      {
        id: "fc-mint-mojito",
        name: "Fresh Virgin Mint Mojito",
        description:
          "Zesty sparkling lime cooler muddled with fresh garden mint leaves, crushed ice, and cane sugar syrup.",
        price: 119,
        category: "Drinks",
        image:
          "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&auto=format&fit=crop&q=60",
        calories: 90,
        rating: 4.7,
        isVeg: true,
      },
      {
        id: "fc-chocolate-shake",
        name: "Belgian Chocolate Thickshake",
        description:
          "Decadent milkshake made with 70% dark Belgian chocolate ganache, whole milk, and chocolate chips.",
        price: 169,
        category: "Drinks",
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&auto=format&fit=crop&q=60",
        calories: 320,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "fc-brownie",
        name: "Chocolate Fudge Brownie",
        description:
          "Warm, dense chocolate brownie loaded with Belgian dark chocolate fudge and topped with roasted walnuts.",
        price: 149,
        category: "Desserts",
        image:
          "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400&auto=format&fit=crop&q=60",
        calories: 310,
        rating: 4.9,
        isVeg: true,
      },
    ],
  },
  {
    id: "nagpur-saoji",
    name: "Nagpur Saoji & Thali House",
    cuisine: "North Indian • Thali • Authentic Saoji",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=60",
    rating: 4.8,
    deliveryTime: 22,
    priceForTwo: 350,
    discount: "50% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "ns-saoji-chicken",
        name: "Special Nagpur Saoji Chicken Thali",
        description:
          "Ultra-authentic hot & fiery Saoji spiced chicken curry served with 2 wheat rotis, basmati rice, dal, and local Nagpur salad.",
        price: 299,
        category: "Thali",
        image:
          "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&auto=format&fit=crop&q=60",
        calories: 580,
        rating: 4.9,
        isVeg: false,
      },
      {
        id: "ns-veg-thali",
        name: "Deluxe Shahi Veg Thali",
        description:
          "Gourmet meal featuring Paneer Butter Masala, yellow Dal Fry, Mix Veg dry curry, Jeera Rice, Butter Roti, and Gulab Jamun.",
        price: 249,
        category: "Thali",
        image:
          "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&auto=format&fit=crop&q=60",
        calories: 520,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "ns-rajasthani-thali",
        name: "Rajasthani Royal Thali",
        description:
          "Traditional thali containing Dal Baati Churma, Gatte Ki Sabzi, Ker Sangri, Bajra Roti, Garlic Chutney & Sweet Malpua.",
        price: 329,
        category: "Thali",
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
        calories: 640,
        rating: 4.9,
        isVeg: true,
      },
      {
        id: "ns-paneer-butter",
        name: "Paneer Butter Masala",
        description:
          "Cottage cheese cubes cooked in a rich, buttery and creamy tomato gravy with traditional North Indian spices.",
        price: 189,
        category: "North Indian",
        image:
          "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&auto=format&fit=crop&q=60",
        calories: 380,
        rating: 4.7,
        isVeg: true,
      },
      {
        id: "ns-dal-makhani",
        name: "Slow-Cooked Dal Makhani",
        description:
          "Black lentils overnight simmered with churned butter, fresh cream, fenugreek leaves, and aromatic garam masala.",
        price: 169,
        category: "North Indian",
        image:
          "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&auto=format&fit=crop&q=60",
        calories: 310,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "ns-butter-chicken",
        name: "Old Delhi Murgh Makhani",
        description:
          "Charcoal-grilled tender tandoori chicken cooked in smooth velvet tomato-butter sauce topped with Kasuri methi.",
        price: 279,
        category: "North Indian",
        image:
          "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400&auto=format&fit=crop&q=60",
        calories: 480,
        rating: 4.9,
        isVeg: false,
      },
    ],
  },
  {
    id: "rolls-station",
    name: "Rolls & Wraps Station",
    cuisine: "Rolls • Fast Food • Wraps",
    image:
      "https://images.unsplash.com/photo-1626700051175-6518c4793f0f?w=600&auto=format&fit=crop&q=60",
    rating: 4.4,
    deliveryTime: 18,
    priceForTwo: 160,
    discount: "30% OFF",
    freeDelivery: false,
    menu: [
      {
        id: "rs-chicken-roll",
        name: "Double Egg Chicken Roll",
        description:
          "Laccha paratha layered with beaten eggs, stuffed with juicy grilled chicken tikka chunks, sliced onions, and green chutney.",
        price: 139,
        category: "Rolls & Wraps",
        image:
          "https://images.unsplash.com/photo-1626700051175-6518c4793f0f?w=400&auto=format&fit=crop&q=60",
        calories: 390,
        rating: 4.5,
        isVeg: false,
      },
      {
        id: "rs-paneer-wrap",
        name: "Crispy Masala Paneer Wrap",
        description:
          "Crispy fried cottage cheese fingers tossed with bell peppers and spiced mayo, wrapped tightly in a soft tortilla.",
        price: 129,
        category: "Rolls & Wraps",
        image:
          "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=60",
        calories: 310,
        rating: 4.4,
        isVeg: true,
      },
      {
        id: "rs-smoky-chicken-wrap",
        name: "Smoky BBQ Chicken Tikka Wrap",
        description:
          "Succulent chicken tikka, grilled bell peppers, mint chutney, and chipotle dressing rolled in flat wheat tortilla.",
        price: 159,
        category: "Rolls & Wraps",
        image:
          "https://images.unsplash.com/photo-1626700051175-6518c4793f0f?w=400&auto=format&fit=crop&q=60",
        calories: 360,
        rating: 4.7,
        isVeg: false,
      },
      {
        id: "rs-falafel-wrap",
        name: "Mediterranean Falafel Hummus Wrap",
        description:
          "Crispy chickpea falafels, garlic hummus, pickled cucumbers, and tahini sauce inside warm pita roll.",
        price: 119,
        category: "Rolls & Wraps",
        image:
          "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=60",
        calories: 280,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "rs-tarri-poha",
        name: "Nagpur Famous Tarri Poha",
        description:
          "Flattened rice cooked with turmeric, mustard seeds & roasted peanuts, drenched in spicy spicy chickpeas tarri gravy.",
        price: 69,
        category: "Snacks",
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
        calories: 220,
        rating: 4.8,
        isVeg: true,
      },
    ],
  },
  {
    id: "south-spice",
    name: "South Indian Spice House",
    cuisine: "South Indian • Healthy",
    image:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=60",
    rating: 4.6,
    deliveryTime: 20,
    priceForTwo: 140,
    discount: "40% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "ss-masala-dosa",
        name: "Butter Masala Dosa",
        description:
          "Crispy fermented rice-and-lentil crepe smeared with fresh butter, stuffed with spiced potato mash, served with sambar.",
        price: 99,
        category: "South Indian",
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
        calories: 260,
        rating: 4.7,
        isVeg: true,
      },
      {
        id: "ss-idli",
        name: "Steamed Rava Idli Sambar",
        description:
          "Two fluffy steamed semolina cakes served with piping-hot vegetable sambar and our signature wet coconut chutney.",
        price: 69,
        category: "South Indian",
        image:
          "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=60",
        calories: 140,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "ss-mysore-dosa",
        name: "Mysore Special Masala Dosa",
        description:
          "Golden crunchy crepe spread with fiery red spicy garlic chutney paste, filled with seasoned potato mash and ghee.",
        price: 119,
        category: "South Indian",
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
        calories: 290,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "ss-medu-vada",
        name: "Crispy Medu Vada (2 Pcs)",
        description:
          "Golden deep-fried lentil donuts with crispy exterior and fluffy interior, paired with tomato garlic chutney & sambar.",
        price: 79,
        category: "South Indian",
        image:
          "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=60",
        calories: 210,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "ss-onion-uttapam",
        name: "Onion Tomato Cheese Uttapam",
        description:
          "Thick fermented rice pancake topped with finely chopped onions, juicy red tomatoes, green chilies, and melted cheese.",
        price: 129,
        category: "South Indian",
        image:
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
        calories: 310,
        rating: 4.7,
        isVeg: true,
      },
    ],
  },
  {
    id: "green-garden",
    name: "Green Garden Salads & Diet",
    cuisine: "Healthy • Salad • Vegan",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=60",
    rating: 4.5,
    deliveryTime: 15,
    priceForTwo: 280,
    discount: "25% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "gg-quinoa",
        name: "Quinoa Avocado Garden Salad",
        description:
          "Fluffy white quinoa tossed with Haas avocado cubes, cucumber, cherry tomatoes, and loaded with virgin olive oil dressing.",
        price: 199,
        category: "Healthy",
        image:
          "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=60",
        calories: 180,
        rating: 4.6,
        isVeg: true,
      },
      {
        id: "gg-paneer-bowl",
        name: "High Protein Grilled Paneer Salad",
        description:
          "Cottage cheese blocks herb-marinated and grilled to perfection, served over a bed of spinach, broccoli, and lemon vinaigrette.",
        price: 189,
        category: "Healthy",
        image:
          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60",
        calories: 220,
        rating: 4.5,
        isVeg: true,
      },
      {
        id: "gg-chicken-salad",
        name: "Roasted Herb Chicken Protein Bowl",
        description:
          "Skinless roasted chicken breast sliced over kale, steamed edamame beans, roasted chickpeas, and tahini dressing.",
        price: 249,
        category: "Healthy",
        image:
          "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=60",
        calories: 280,
        rating: 4.8,
        isVeg: false,
      },
      {
        id: "gg-fruit-bowl",
        name: "Exotic Tropical Fruit Acai Bowl",
        description:
          "Chilled acai berry puree topped with sliced kiwi, fresh strawberries, banana, chia seeds, and honey drizzle.",
        price: 179,
        category: "Healthy",
        image:
          "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&auto=format&fit=crop&q=60",
        calories: 160,
        rating: 4.7,
        isVeg: true,
      },
    ],
  },
  {
    id: "sweet-treats",
    name: "Sweet Treats & Dessert Parlour",
    cuisine: "Desserts • Cakes • Ice Cream",
    image:
      "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&auto=format&fit=crop&q=60",
    rating: 4.7,
    deliveryTime: 15,
    priceForTwo: 180,
    discount: "50% OFF",
    freeDelivery: true,
    menu: [
      {
        id: "st-lava-cake",
        name: "Warm Chocolate Lava Cake",
        description:
          "Rich dark chocolate cake with a sweet gooey liquid chocolate center that overflows upon first cut.",
        price: 99,
        category: "Desserts",
        image:
          "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&auto=format&fit=crop&q=60",
        calories: 290,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "st-pastry",
        name: "Red Velvet Pastry",
        description:
          "Fluffy layers of sweet red velvet cake paired with a luxurious and light vanilla cream-cheese frosting.",
        price: 119,
        category: "Desserts",
        image:
          "https://images.unsplash.com/photo-1586985289688-ca9cf499368a?w=400&auto=format&fit=crop&q=60",
        calories: 240,
        rating: 4.7,
        isVeg: true,
      },
      {
        id: "st-gulab-jamun",
        name: "Hot Gulab Jamun with Rabri (2 Pcs)",
        description:
          "Soft milk-solid dumplings soaked in rose cardamom sugar syrup, topped with thick condensed saffron rabri.",
        price: 89,
        category: "Desserts",
        image:
          "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=400&auto=format&fit=crop&q=60",
        calories: 260,
        rating: 4.9,
        isVeg: true,
      },
      {
        id: "st-cheesecake",
        name: "New York Blueberry Cheesecake",
        description:
          "Classic dense baked cheesecake with graham cracker crust, topped with sweet wild blueberry compote.",
        price: 169,
        category: "Desserts",
        image:
          "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&auto=format&fit=crop&q=60",
        calories: 320,
        rating: 4.8,
        isVeg: true,
      },
      {
        id: "st-kulfi",
        name: "Shahi Kesar Pista Kulfi Stick",
        description:
          "Traditional slow-churned Indian ice cream infused with saffron, chopped pistachios, and green cardamom.",
        price: 69,
        category: "Desserts",
        image:
          "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400&auto=format&fit=crop&q=60",
        calories: 150,
        rating: 4.7,
        isVeg: true,
      },
    ],
  },
];
