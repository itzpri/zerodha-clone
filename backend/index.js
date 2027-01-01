require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require('body-parser');
const cors = require('cors');
const cookieParser = require("cookie-parser");
const { userVerification } = require("./Middlewares/AuthMiddleware");

const {HoldingsModel} = require("./model/HoldingsModel");
const { PositionsModel } = require('./model/PositionsModel');
const { OrdersModel }  = require('./model/OrdersModel');
const {UsersModel}  = require('./model/UsersModel');

const authRoute = require("./Routes/AuthRoute");


const PORT = process.env.PORT || 3002;
const uri = process.env.MONGODB_URI || process.env.MONGO_URL;

const app = express();
app.use(
    cors({
        origin: (process.env.DEMO_ALLOWED_ORIGINS || "http://localhost:3000,http://localhost:3001").split(",").map(s=>s.trim()),
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);
app.use(cookieParser());
app.use(bodyParser.json());

//Route
app.use("/api/auth", authRoute);

app.get('/allHoldings', userVerification, async (req, res) => {
  try {
    const allHoldings = await HoldingsModel.find({
      userId: req.userId
    });

    res.json(allHoldings);

  } catch (error) {
    console.error("Holdings error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch holdings"
    });
  }
});

app.get('/allPositions', userVerification, async(req , res) => {
  let allPositions = await PositionsModel.find({userId:req.userId});
  res.json(allPositions);
});

app.post("/newOrder",userVerification,async(req , res) => {
  try {
    const { name, qty, price, mode } = req.body;
    const userId = req.userId;
    if (typeof name !== 'string' || !/^[A-Z0-9&.-]{1,24}$/.test(name) ||
        !Number.isSafeInteger(qty) || qty < 1 || qty > 10000 ||
        typeof price !== 'number' || !Number.isFinite(price) || price <= 0 || price > 1000000 ||
        !['BUY','SELL'].includes(mode)) {
      return res.status(400).json({success:false,message:"Invalid simulated order"});
    }

    // 1. Existing holding find karo
    const existingHolding = await HoldingsModel.findOne({
      userId: userId,
      name: name,
    });

    // 2. BUY
    if (mode === "BUY") {

      if (existingHolding) {

        const oldQty = existingHolding.qty;
        const oldAvg = existingHolding.avg;

        const newQty = oldQty + Number(qty);

        const newAvg =
          ((oldQty * oldAvg) + (Number(qty) * Number(price))) / newQty;

        existingHolding.qty = newQty;
        existingHolding.avg = newAvg;
        existingHolding.price = Number(price);

        await existingHolding.save();

      } else {

        const newHolding = new HoldingsModel({
          userId: userId,
          name: name,
          qty: Number(qty),
          avg: Number(price),
          price: Number(price),
        });

        await newHolding.save();
      }
    }


    // 2. SELL
if (mode === "SELL") {

  if (!existingHolding) {
    return res.status(400).json({
      success: false,
      message: "You don't own this stock",
    });
  }

  if (existingHolding.qty < Number(qty)) {
    return res.status(400).json({
      success: false,
      message: "Not enough quantity available",
    });
  }

  existingHolding.qty =
    existingHolding.qty - Number(qty);

  // Agar saare shares sell ho gaye
  if (existingHolding.qty === 0) {

    await HoldingsModel.deleteOne({
      _id: existingHolding._id,
    });

  } else {

    await existingHolding.save();
  }
}

    // 3. Order database mein save karo
    const newOrder = new OrdersModel({
      userId: userId,
      name: name,
      qty: Number(qty),
      price: Number(price),
      mode: mode,
    });

    await newOrder.save();



    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
    });

  } catch (error) {
    console.error("Order error:", error);

    return res.status(500).json({
      success: false,
      message: "Order failed",
    });
  }      
});


if(require.main === module) app.listen(PORT, async () => {
   console.log("app started");
   try {
        await mongoose.connect(uri);
        console.log("DB Connected");
    } catch (err) {
        console.log("Connection Error:", err);
    }
})
module.exports = app;
