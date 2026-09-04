const {Schema} = require("mongoose");

const HoldingsSchema = new Schema({
     userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  name: {
    type: String,
    required: true,
  },

  qty: {
    type: Number,
    required: true,
    default: 0,
  },

  avg: {
    type: Number,
    required: true,
    default: 0,
  },

  price: {
    type: Number,
    default: 0,
  },

  net: {
    type: Number,
    default: 0,
  },

  day: {
    type: Number,
    default: 0,
  },

  isLoss: {
    type: Boolean,
    default: false,
  },

});
module.exports = {HoldingsSchema};