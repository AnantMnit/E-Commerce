import Product from "../model/products.model.js"
import { redis } from "../lib/redis.js"
import cloudinary from "../lib/cloudinary.js";

export const getAllProducts = async (req,res)=>{
    try{
        const products = await Product.find({});

        res.json({products})
    }catch (error) {
		console.log("Error in getAllProducts controller", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
};

export const getFeaturedProducts = async (req,res)=>{
    try{
        const featuredProducts = await redis.get("featured_products");

        if (featuredProducts){
            return res.json(JSON.parse(featuredProducts));
        }

        featuredProducts = await Product.find({isFeatured:true}).lean();
        //.lean() --> returns a plain js object instead of a mongodb document;
        //which is good for performance   
        if (!featuredProducts){
            return res.status(404).json({msg:"No Featured Product in Database"});
        }

        await redis.set('featured_products',featuredProducts);

        res.json(featuredProducts);
    }catch (error) {
		console.log("Error in getAllProducts controller", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
};

export const createProduct = async(req,res)=>{
    try{
        const { name, description, price, image, category } = req.body;

        let cloudinaryResponse = null;

        if (image){
            cloudinaryResponse = await cloudinary.uploader.upload(image,{folder : "products"});
        }

        const product = await Product.create({
            name,
            description,
            price,
            image:cloudinaryResponse?.secure_url ? cloudinaryResponse.secure_url : "",
            category,
        })

        res.status(201).json(product);

    }catch (error) {
		console.log("Error in createProduct controller", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
}

export const deleteProduct = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id);

		if (!product) {
			return res.status(404).json({ message: "Product not found" });
		}

		if (product.image) {
			const product = Product.findById(req.params.id);
			try {
				await cloudinary.uploader.destroy(`products/${publicId}`);
				console.log("deleted image from cloduinary");
			} catch (error) {
				console.log("error deleting image from cloduinary", error);
			}
		}

		await Product.findByIdAndDelete(req.params.id);

		res.json({ message: "Product deleted successfully" });
	} catch (error) {
		console.log("Error in deleteProduct controller", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
};

// export const deleteProduct = async (req,res)=>{
//     try {
//         const product = Product.findById(req.params.id);

//         if (!product){
//             return res.status(404).json({ message: "Product not found" });
//         }

//         if (product.image){
//             const publicId = product.image.split("/").pop().split(".")[0];
//             /*

//             Explanation:
            
//             // product.image ="https://res.cloudinary.com/demo/image/upload/v1712/products/shoes_abc123.png"
//             product.image.split("/") ---> {
//                 [
//                     "https:",
//                     "",
//                     "res.cloudinary.com",
//                     "demo",
//                     "image",
//                     "upload",
//                     "v1712",
//                     "products",
//                     "shoes_abc123.png"
//                 ]
//             }
            
//             .pop()----->"shoes_abc123.png"

//             .split(".")---> ["shoes_abc123", "png"]
//             [0]--->"shoes_abc123"

//             publicId = "shoes_abc123"

//             */

//             try{
//                 await cloudinary.uploader.destroy(`products/${publicId}`);
//                 console.log("deleted image from cloduinary");
//             }catch{
// 				console.log("error deleting image from cloduinary", error);
//             }
//         }
//         await Product.findByIdAndDelete(req.params.id);
//     } catch (error) {
// 		console.log("Error in deleteProduct controller", error.message);
// 		res.status(500).json({ message: "Server error", error: error.message });
// 	}
// };

export const getRecommendedProducts = async(req,res)=>{
    try {
        const products = await Product.aggregate([
			{
				$sample: { size: 4 },
			},
			{
				$project: {
					_id: 1,
					name: 1,
					description: 1,
					image: 1,
					price: 1,
				},
			},
		]);

        res.json(products)
    } catch (error) {
		console.log("Error in getRecommendedProducts controller", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
}

export const getProductsByCategory = async (req,res)=>{
    const {category} = req.params;
    try {

        const products = await Product.find({category}).lean();
        res.json( { products } )
    } catch (error) {
		console.log("Error in getProductsByCategory controller", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
}

export const toggleFeaturedProducts = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id);
		if (product) {
			product.isFeatured = !product.isFeatured;
			const updatedProduct = await product.save();
			await updateFeaturedProductsCache();
			res.json(updatedProduct);
		} else {
			res.status(404).json({ message: "Product not found" });
		}
	} catch (error) {
		console.log("Error in toggleFeaturedProduct controller", error.message);
		res.status(500).json({ message: "Server error", error: error.message });
	}
};


async function updateFeaturedProductsCache(){
    try {
        const featuredProducts = await Product.find({ isFeatured: true }).lean(); 
        await redis.set("featured_products", JSON.stringify(featuredProducts));
    } catch (error) {
		console.log("error in update cache function");
        
    }

}