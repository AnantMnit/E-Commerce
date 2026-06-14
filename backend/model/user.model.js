import mongoose from "mongoose";
const Schema = mongoose.Schema;
import bcrypt from "bcryptjs";

const userSchema = new Schema({
    name:{
        type:String,
        required:[true,"Name is required"]
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        unique:true,
        lowercase:true,
        trim:true
        
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minLength:[6,"Password must be atleast 6 characters long"]
    },
    cartItems:[{
        quantity:{
            type:Number,
            default:1
        },
        product:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Product"
        }

    }],
    role:{
        type:String,
        enum:["customer","admin"],
        default:"customer"
    }
},{
    timestamps:true
})


userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});   

userSchema.methods.comparePassword = async function(password){
    return bcrypt.compare(password,this.password);
}

const User = mongoose.model("User",userSchema);

export default User;

