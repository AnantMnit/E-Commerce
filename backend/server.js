import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./lib/db.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js"
import productRoutes from "./routes/product.routes.js"
import cartRoutes from "./routes/cart.routes.js"
import couponRoutes from "./routes/coupon.routes.js"
import paymentRoutes from "./routes/payment.routes.js"
import analyticRoutes from "./routes/analytics.routes.js"




dotenv.config()

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(express.json( { limit: "10mb" }));

app.use(cookieParser());





app.use("/api/auth" ,authRoutes);
app.use("/api/products" ,productRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/coupons",couponRoutes);
app.use("/api/payments",paymentRoutes);
app.use("/api/analytics",analyticRoutes);










app.listen(PORT,()=>{
    console.log("server is running on http://localhost:" + PORT);
    connectDB();
});