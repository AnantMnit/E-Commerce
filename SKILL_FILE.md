# E-Commerce Project - Skill Documentation

## Project Overview
A full-stack e-commerce application with modern authentication, payment processing, and admin dashboard capabilities.

## Technology Stack

### Backend Technologies
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (via Mongoose ODM)
- **Redis** - Caching layer (ioredis + @upstash/redis)
- **JWT** - Authentication (access tokens: 15min, refresh tokens: 7d)
- **Stripe** - Payment processing
- **Cloudinary** - Image storage and management
- **bcryptjs** - Password hashing
- **Cookie-parser** - Session management

### Frontend Technologies
- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Zustand** - State management
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **Framer Motion** - Animation library
- **Recharts** - Data visualization/charts
- **Lucide React** - Icon library
- **React Hot Toast** - Toast notifications
- **Stripe JS** - Frontend payment integration
- **React Confetti** - Celebration effects

## Mind Map Flow

### User Authentication Flow
```
User Signup/Login
    ↓
Validate Credentials
    ↓
Generate JWT Tokens (Access + Refresh)
    ↓
Store Refresh Token in Redis
    ↓
Set HttpOnly Cookies
    ↓
Return User Data
    ↓
Auto-refresh Access Token (expires in 15min)
    ↓
Logout → Clear Cookies + Delete Redis Token
```

### Product Management Flow
```
Admin Dashboard
    ↓
Create Product (with Cloudinary image upload)
    ↓
Store in MongoDB
    ↓
Cache Featured Products in Redis
    ↓
Display Products (with category filtering)
    ↓
Toggle Featured Status (updates Redis cache)
```

### Shopping Cart Flow
```
User Browses Products
    ↓
Add to Cart (Zustand state + MongoDB)
    ↓
Update Quantity/Remove Items
    ↓
Apply Coupon Code (validates against user-specific coupons)
    ↓
Calculate Totals (with discount)
    ↓
Proceed to Checkout
```

### Payment Flow
```
Cart Review
    ↓
Create Stripe Checkout Session
    ↓
Apply Coupon (if valid)
    ↓
Redirect to Stripe Payment Page
    ↓
Payment Success/Failure
    ↓
Webhook/Callback Processing
    ↓
Create Order in MongoDB
    ↓
Deactivate Used Coupon
    ↓
Generate New Coupon (if total ≥ $200)
    ↓
Clear Cart
```

### Analytics Flow
```
Admin Dashboard
    ↓
Fetch Sales Data (MongoDB aggregation)
    ↓
Calculate Metrics (total sales, orders, revenue)
    ↓
Display Charts (Recharts visualization)
    ↓
Real-time Updates
```

## Core Features

### 1. Authentication System
- **User Registration**: Email/password signup with validation
- **User Login**: Secure authentication with JWT
- **Token Refresh**: Automatic access token renewal
- **Password Security**: bcrypt hashing with salt rounds
- **Session Management**: HttpOnly cookies for security
- **Role-Based Access**: Customer vs Admin roles

### 2. Product Management
- **CRUD Operations**: Create, read, update, delete products
- **Image Upload**: Cloudinary integration for product images
- **Category System**: Organize products by categories
- **Featured Products**: Highlight special products with Redis caching
- **Product Recommendations**: Random product suggestions
- **Search & Filter**: Category-based product filtering

### 3. Shopping Cart
- **Add to Cart**: Real-time cart updates
- **Quantity Management**: Increase/decrease item quantities
- **Remove Items**: Delete products from cart
- **Persistent Storage**: Cart saved in MongoDB
- **State Management**: Zustand for client-side state
- **Real-time Totals**: Automatic subtotal/total calculation

### 4. Coupon System
- **Coupon Generation**: Automatic gift coupons for high-value orders
- **User-Specific**: Coupons tied to individual users
- **Discount Application**: Percentage-based discounts
- **Validation**: Server-side coupon verification
- **One-time Use**: Coupons deactivate after use
- **Expiration**: 30-day coupon validity

### 5. Payment Processing
- **Stripe Integration**: Secure payment gateway
- **Checkout Sessions**: Seamless payment flow
- **Coupon Application**: Stripe coupon integration
- **Order Creation**: Automatic order generation
- **Payment Tracking**: Session ID for transaction tracking
- **Success/Failure Pages**: User feedback on payment status

### 6. Admin Dashboard
- **Product Management**: Full CRUD for products
- **Analytics Dashboard**: Sales metrics and charts
- **Featured Products**: Toggle featured status
- **Order Overview**: View order history
- **Revenue Tracking**: Total sales monitoring
- **User Management**: View user base

### 7. Analytics & Reporting
- **Sales Metrics**: Total orders, revenue, products sold
- **Visual Charts**: Bar charts, line charts with Recharts
- **Real-time Data**: Live dashboard updates
- **Category Breakdown**: Sales by product category
- **Performance Tracking**: Monitor business growth

## Database Schema

### User Model
```javascript
{
  name: String (required)
  email: String (unique, required)
  password: String (hashed, required)
  cartItems: [{
    quantity: Number
    product: ObjectId (ref: Product)
  }]
  role: String (enum: ["customer", "admin"])
  timestamps: true
}
```

### Product Model
```javascript
{
  name: String (required)
  description: String (required)
  price: Number (min: 0, required)
  image: String (Cloudinary URL, required)
  category: String (required)
  isFeatured: Boolean (default: false)
  timestamps: true
}
```

### Order Model
```javascript
{
  user: ObjectId (ref: User)
  products: [{
    product: ObjectId (ref: Product)
    quantity: Number
    price: Number
  }]
  totalAmount: Number
  stripeSessionId: String
  timestamps: true
}
```

### Coupon Model
```javascript
{
  code: String (unique)
  discountPercentage: Number
  expirationDate: Date
  userId: ObjectId (ref: User)
  isActive: Boolean (default: true)
}
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh-token` - Refresh access token
- `GET /api/auth/profile` - Get user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/featured` - Get featured products (cached)
- `POST /api/products` - Create product (admin)
- `DELETE /api/products/:id` - Delete product (admin)
- `GET /api/products/recommendations` - Get recommended products
- `GET /api/products/category/:category` - Get products by category
- `PATCH /api/products/:id/featured` - Toggle featured status (admin)

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `DELETE /api/cart` - Remove item from cart
- `PUT /api/cart/:id` - Update item quantity

### Coupons
- `GET /api/coupons` - Get user coupon
- `POST /api/coupons/validate` - Validate and apply coupon

### Payments
- `POST /api/payments/create-checkout-session` - Create Stripe session
- `POST /api/payments/checkout-success` - Process successful payment

### Analytics
- `GET /api/analytics` - Get analytics data (admin)

## State Management (Zustand Stores)

### useUserStore
- User authentication state
- Login/Signup/Logout functions
- Token refresh mechanism
- Auth checking status

### useCartStore
- Cart items management
- Add/remove/update functions
- Coupon application
- Total/subtotal calculation
- Cart persistence

### useProductStore
- Product data management
- Featured products caching
- Category filtering
- Product recommendations

## Security Features
- **HttpOnly Cookies**: Prevent XSS attacks
- **JWT Token Expiration**: Access tokens (15min), Refresh tokens (7d)
- **Password Hashing**: bcrypt with salt rounds
- **Redis Token Storage**: Secure refresh token management
- **Role-Based Access Control**: Admin-only routes
- **Environment Variables**: Sensitive data protection
- **CORS Configuration**: Cross-origin request security

## Performance Optimizations
- **Redis Caching**: Featured products cached for fast access
- **MongoDB Aggregation**: Efficient data queries
- **Lean Queries**: Plain JavaScript objects for better performance
- **Lazy Loading**: Components load on demand
- **Image Optimization**: Cloudinary automatic optimization
- **State Management**: Zustand for efficient re-renders

## Deployment Considerations
- Environment variables for sensitive data
- MongoDB connection string
- Redis connection (Upstash or self-hosted)
- Stripe API keys (publishable & secret)
- Cloudinary cloud name and API keys
- CORS configuration for production domain
- Secure cookie settings (httpOnly, secure, sameSite)

## Development Workflow
1. Backend server runs on port 5000
2. Frontend dev server runs on port 5173 (Vite)
3. MongoDB connection via Mongoose
4. Redis for caching and token storage
5. Hot module replacement for frontend
6. Nodemon for backend auto-restart

## Key Files Structure
```
backend/
├── server.js              # Express server setup
├── controllers/           # Business logic
├── routes/               # API endpoints
├── model/                # MongoDB schemas
├── lib/                  # Utilities (DB, Redis, Cloudinary, Stripe)
└── middlewares/          # Auth middleware

frontend/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Page components
│   ├── stores/           # Zustand state stores
│   ├── lib/              # Axios configuration
│   └── main.jsx          # React entry point
├── index.html            # HTML template
└── vite.config.js        # Vite configuration
```

## Learning Outcomes
- Full-stack development with MERN stack
- JWT authentication with refresh tokens
- Redis caching strategies
- Stripe payment integration
- Cloudinary image management
- State management with Zustand
- Modern React patterns (React 19)
- TailwindCSS styling
- API design and RESTful architecture
- Database modeling with Mongoose
- Security best practices
- Performance optimization techniques
