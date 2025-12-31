import mongoose from "mongoose";
// βιβλιοθήκη mongoose = να συνδεθείς με το MongoDB Atlas, να δημιουργείς models / schemas, να κάνεις CRUD operations στη βάση


// Mongoose Schema, δηλαδή ένα “μοντέλο” που λέει στο MongoDB τι πεδία θα έχει ένα προϊόν στο database
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true},
    price: { type: Number, required: true },
    image: { type: Array, required: true },
    category: { type: String, required: true},
    subCategory : { type: String, required: true},
    sizes: { type:Array,  required: true},
    bestseller: {type: Boolean},
    date: {type: Number, required: true}
})

// schema = λέει τι μορφή έχουν τα δεδομένα, model = είναι το “εργαλείο” που χρησιμοποιεί το σχέδιο και κάνεις CRUD στη βάση
// 'product' είναι το όνομα της συλλογής (collection) στο MongoDB, productSchema είναι ο “οδηγός” που λέει τι πεδία θα έχει κάθε product
// productModel = Είναι το εργαλείο/κλάση που σου δίνει πρόσβαση στη MongoDB collection "products"
// Το Mongoose κρατάει cache με όλα τα models που έχουν ήδη δημιουργηθεί, Αν υπάρχει το επιστρέφει χωρίς να ξαναδημιουργήσει το model
const productModel = mongoose.models.product || mongoose.model('product',productSchema);

export default productModel