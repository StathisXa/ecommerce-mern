import {v2 as cloudinary} from "cloudinary"
// χρησιμοποιούμε το Cloudinary v2 API για να ανεβάζουμε αρχεία (εικόνες, βίντεο) στο cloud, μετονομάζει το v2 σε cloudinary για να είναι πιο εύκολο στη χρήση

const connectCloudinary = async () => {

    // Η config() είναι μια μέθοδος που χρησιμοποιείται για ρύθμιση του Cloudinary SDK
    cloudinary.config({
        // Λέει ποιο cloud_name, api_key και api_secret να χρησιμοποιεί
        cloud_name: process.env.CLOUDINARY_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_SECRET_KEY
    })

}

export default connectCloudinary;