import { v2 as cloudinary } from "cloudinary"
import productModel from "../models/productModel.js"

// function for add product
const addProduct = async (req, res) => {

    // console.log("BODY:", req.body);
    // console.log("FILES:", req.files);

    try {
        // Αποσυμπιέζει τα πεδία που έρχονται από το frontend μέσα στο req.body
        const { name, description, price, category, subCategory, sizes, bestseller } = req.body

        // upload.fields που χρησιμοποιήσαμε στο router βάζει τα αρχεία στο req.files, req.files δεν είναι array, αλλά αντικείμενο
        // Κάθε πεδίο (image1..image4) μεσα στο req.files είναι πίνακας, ακόμα κι αν έχει 1 αρχείο
        // Αν υπάρχει, παίρνουμε το πρώτο αρχείο ([0]). Αν όχι, γίνεται undefined
        // req.files.image1 && req.files.image1[0] = ειναι σαν if, αν υπαρχει παιρνει το πρωτο αλλιως undefined
        const image1 = req.files.image1 && req.files.image1[0]
        const image2 = req.files.image2 && req.files.image2[0]
        const image3 = req.files.image3 && req.files.image3[0]
        const image4 = req.files.image4 && req.files.image4[0]

        // filter = συνάρτηση callback που επιστρέφει true ή false, σφαιρουμε τα undefined
        const images = [image1, image2, image3, image4].filter((item => item !== undefined))

        // imagesUrl → array με URLs, όχι με objects, Promise.all → συλλέγει όλα τα secure_url
        // Promise.all = Περιμένει ΟΛΑ τα Promises να τελειώσουν, και ΕΠΙΣΤΡΕΦΕΙ έναν πίνακα με ΤΑ ΑΠΟΤΕΛΕΣΜΑΤΑ των Promises
        let imagesUrl = await Promise.all(
            // map async γιατί θέλουμε να ανεβάσουμε κάθε εικόνα στο Cloudinary, Κάθε item είναι ένα αρχείο (π.χ. { path: 'uploads/a.png', filename: 'a.png' })
            images.map(async (item) => {
                // Καλούμε την Cloudinary API για να ανεβάσουμε την εικόνα που βρίσκεται στο item.path
                // await σημαίνει ότι περιμένουμε να ολοκληρωθεί το upload πριν συνεχίσουμε
                // Η Cloudinary API πάντα γυρνάει όλο το αντικείμενο, Εσύ επιλέγεις τι θέλεις να κρατήσεις
                // result = είναι ένα αντικείμενο που περιέχει πληροφορίες για την εικόνα, όπως URL, μέγεθος, width, κλπ
                let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
                // εγω θελω μονο το secure_url απο όλες τις πληροφοριες του result
                return result.secure_url
            })
        )


        // Είναι ένα object που ετοιμάζεις για να το στείλεις στη MongoDB
        const productData = {
            name,
            description,
            // frontend όλα στέλνονται ως string το μετατρέπεις σε αυτο που θες
            price: Number(price),
            category,
            subCategory,
            bestseller: bestseller === "true" ? true : false,
            // JSON.parse() μετατρέπει string → array
            sizes: JSON.parse(sizes),
            image: imagesUrl,
            // Αυτό δημιουργεί timestamp
            date: Date.now()
        }

        console.log(productData);

        // Εδώ δημιουργείς ΜΙΑ ΝΕΑ ΕΓΓΡΑΦΗ (document) στο MongoDB model σου, ΑΛΛΑ ακόμα δεν έχει αποθηκευτεί στη βάση
        const product = new productModel(productData)
        // Εδώ γίνεται η πραγματική αποθήκευση στη βάση
        await product.save()
        // Τότε η API απαντάει στον client
        res.json({ success: true, message: "Product Added" })

    }
    catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }


}



// function for list product
const listProducts = async (req, res) => {

    try {

        const products = await productModel.find({});
        res.json({ success: true, products })

    }
    catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }


}



// function for removing product
const removeProduct = async (req, res) => {

    try {

        await productModel.findByIdAndDelete(req.body.id)
        res.json({ success: true, message: "Product removed" })

    }
    catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }


}




// function for single product Info
const singleProduct = async (req, res) => {

    try {

        const { productId } = req.body;
        // Κάνει αναζήτηση στη βάση δεδομένων MongoDB χρησιμοποιώντας το Mongoose productModel
        // Η μέθοδος findById παίρνει ένα productId και επιστρέφει το αντίστοιχο προϊόν
        const product = await productModel.findById(productId)
        res.json({ success: true, product })

    }
    catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }


}


export { listProducts, addProduct, removeProduct, singleProduct }